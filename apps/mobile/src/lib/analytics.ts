import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { OnboardingAnswers } from '../types/models';
import { API_BASE_URL } from './api';
import { isSupabaseConfigured, supabase } from './supabase';

const ANON_ID_KEY = 'me_fly_anon_id_v1';
const LOCAL_EVENTS_KEY = 'me_fly_events_v1';
const MAX_LOCAL_EVENTS = 50;

let cachedAnonId: string | null = null;

async function readItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    }
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

async function writeItem(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    } else {
      await AsyncStorage.setItem(key, value);
    }
  } catch {
    // Never block UX for storage errors
  }
}

function generateAnonId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  return `mf_${ts}_${rand}`;
}

export async function getOrCreateAnonId(): Promise<string> {
  if (cachedAnonId) return cachedAnonId;
  const existing = await readItem(ANON_ID_KEY);
  if (existing && existing.trim().length > 0) {
    cachedAnonId = existing;
    return existing;
  }
  const created = generateAnonId();
  cachedAnonId = created;
  await writeItem(ANON_ID_KEY, created);
  return created;
}

export async function trackEvent(
  eventName: string,
  props: Record<string, unknown> = {},
  userId?: string | null
): Promise<void> {
  try {
    const anonId = await getOrCreateAnonId();
    const payload = {
      anon_id: anonId,
      user_id: userId && userId !== 'local-guest' ? userId : null,
      event_name: eventName,
      platform: Platform.OS,
      props,
      ts: new Date().toISOString(),
    };

    // Cap local ring buffer for quick debugging/inspection
    const raw = await readItem(LOCAL_EVENTS_KEY);
    const list: unknown[] = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.push(payload);
    const trimmed = list.slice(-MAX_LOCAL_EVENTS);
    await writeItem(LOCAL_EVENTS_KEY, JSON.stringify(trimmed));

    // Fire-and-forget to ad-blocker-safe FastAPI endpoint when configured.
    // The backend already forwards events to Supabase with service_role privileges.
    if (API_BASE_URL) {
      fetch(`${API_BASE_URL}/api/activity/step`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anon_id: payload.anon_id,
          user_id: payload.user_id,
          event_name: payload.event_name,
          platform: payload.platform,
          props: payload.props,
        }),
      }).catch(() => {});
      return;
    }

    // Fallback direct insert only when no backend API URL is configured
    if (isSupabaseConfigured && supabase) {
      void supabase
        .from('analytics_events')
        .insert({
          anon_id: payload.anon_id,
          user_id: payload.user_id,
          event_name: payload.event_name,
          platform: payload.platform,
          props: payload.props,
        })
        .then(() => {}, () => {});
    }
  } catch {
    // Telemetry must never crash or delay UI
  }
}

export async function syncOnboardingProfile(
  anonId: string,
  answers: OnboardingAnswers,
  userId?: string | null
): Promise<void> {
  try {
    const cleanUserId = userId && userId !== 'local-guest' ? userId : null;
    const record = {
      anon_id: anonId,
      user_id: cleanUserId,
      country: answers.country ?? null,
      city: answers.city?.name ?? null,
      archetype: answers.archetype,
      occupation: answers.occupation ?? null,
      dress_code: answers.dressCode ?? null,
      context_tags: answers.contextTags ?? [],
      referral_source: answers.referralSource ?? null,
    };

    // Send onboarding profile via backend (which upserts with service_role privileges).
    // Avoids direct browser upsert 403 because onboarding_responses has no public SELECT policy.
    if (API_BASE_URL) {
      fetch(`${API_BASE_URL}/api/activity/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      }).catch(() => {});
    }
  } catch {
    // Non-blocking
  }
}
