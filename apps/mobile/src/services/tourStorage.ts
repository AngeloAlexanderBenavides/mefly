import AsyncStorage from '@react-native-async-storage/async-storage';
import { IS_WEB } from '../lib/platform';

const HOME_TOUR_LEGACY_KEY = 'me_fly_home_tour_seen_v1';
const HOME_TOUR_STATE_KEY = 'me_fly_home_tour_state_v2';

export type HomeTourState =
  | { status: 'unstarted' }
  | { status: 'active'; step: number }
  | { status: 'replay'; step: number }
  | { status: 'awaiting_upload'; photoCountBefore: number }
  | { status: 'awaiting_share' }
  | { status: 'done' };

export interface TourRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function storageGet(key: string): Promise<string | null> {
  try {
    if (IS_WEB) {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    }
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

async function storageSet(key: string, value: string): Promise<void> {
  try {
    if (IS_WEB) {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    } else {
      await AsyncStorage.setItem(key, value);
    }
  } catch {
    // Non-blocking
  }
}

export async function readHomeTourState(): Promise<HomeTourState> {
  const raw = await storageGet(HOME_TOUR_STATE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as HomeTourState;
      if (parsed && typeof parsed.status === 'string') {
        if (
          (parsed.status === 'active' || parsed.status === 'replay') &&
          typeof parsed.step === 'number'
        ) {
          return { status: parsed.status, step: Math.max(0, Math.min(2, parsed.step)) };
        }
        if (
          parsed.status === 'awaiting_upload' &&
          typeof parsed.photoCountBefore === 'number'
        ) {
          return { status: 'awaiting_upload', photoCountBefore: parsed.photoCountBefore };
        }
        if (
          parsed.status === 'awaiting_share' ||
          parsed.status === 'done' ||
          parsed.status === 'unstarted'
        ) {
          return parsed;
        }
      }
    } catch {
      // Fallback below
    }
  }
  const legacy = await storageGet(HOME_TOUR_LEGACY_KEY);
  if (legacy === '1') return { status: 'done' };
  return { status: 'unstarted' };
}

export async function writeHomeTourState(state: HomeTourState): Promise<void> {
  await storageSet(HOME_TOUR_STATE_KEY, JSON.stringify(state));
}

export async function markHomeTourDone(): Promise<void> {
  await Promise.all([
    storageSet(HOME_TOUR_STATE_KEY, JSON.stringify({ status: 'done' })),
    storageSet(HOME_TOUR_LEGACY_KEY, '1'),
  ]);
}
