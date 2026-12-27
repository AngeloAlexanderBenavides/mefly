import { useCallback } from 'react';
import { Platform } from 'react-native';
import { getOrCreateAnonId, syncOnboardingProfile, trackEvent } from '../lib/analytics';
import { IS_WEB } from '../lib/platform';
import { MOOD_EQUIPPED_KEYS, STARTER_GARMENTS, STARTER_OUTFITS } from '../lib/starterCloset';
import { supabase } from '../lib/supabase';
import {
  buildStarterWearLogs,
  createDefaultGuestProfile,
  equippedFromKeys,
} from '../services/localStorageService';
import type {
  EquippedMap,
  Garment,
  OnboardingAnswers,
  Outfit,
  Profile,
} from '../types/models';

export interface UseAuthActionsParams {
  profile: Profile | null;
  garments: Garment[];
  setProfile: React.Dispatch<React.SetStateAction<Profile | null>>;
  setGarments: React.Dispatch<React.SetStateAction<Garment[]>>;
  setOutfits: React.Dispatch<React.SetStateAction<Outfit[]>>;
  setWearLogs: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setEquipped: React.Dispatch<React.SetStateAction<EquippedMap>>;
  setMood: React.Dispatch<React.SetStateAction<string>>;
  loadUserData: (
    userId: string,
    email?: string | null,
    metadata?: Record<string, any> | null
  ) => Promise<void>;
  showMessage: (msg: string) => void;
}

export function useAuthActions({
  profile,
  garments,
  setProfile,
  setGarments,
  setOutfits,
  setWearLogs,
  setEquipped,
  setMood,
  loadUserData,
  showMessage,
}: UseAuthActionsParams) {
  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) return { error: 'Servicio de autenticación no disponible.' };
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      if (data.user) {
        await loadUserData(data.user.id, data.user.email, data.user.user_metadata);
        void trackEvent('signin_completed', {}, data.user.id);
        const first = String(
          data.user.user_metadata?.first_name ?? data.user.user_metadata?.given_name ?? ''
        ).trim();
        showMessage(first ? `Hola, ${first}` : 'Sesión iniciada');
      }
      return {};
    },
    [loadUserData, showMessage]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      return { error: 'Inicio con Google no disponible en este entorno.' };
    }
    const redirectTo =
      IS_WEB && typeof window !== 'undefined' ? window.location.origin : 'mefly://auth';
    void trackEvent('oauth_google_started', { platform: Platform.OS });
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, firstName: string, lastName = '') => {
      if (!supabase) return { error: 'Registro no disponible en este entorno.' };
      const cleanFirst = firstName.trim();
      const cleanLast = lastName.trim();
      const fullName = [cleanFirst, cleanLast].filter(Boolean).join(' ') || 'Invitada';
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: cleanFirst,
            last_name: cleanLast,
            full_name: fullName,
          },
        },
      });
      if (error) return { error: error.message };
      if (data.user && data.session) {
        await supabase.from('profiles').update({ display_name: fullName }).eq('id', data.user.id);
        void supabase
          .from('profiles')
          .update({ first_name: cleanFirst || null, last_name: cleanLast || null })
          .eq('id', data.user.id)
          .then(
            () => {},
            () => {}
          );
        await loadUserData(data.user.id, data.user.email, {
          first_name: cleanFirst,
          last_name: cleanLast,
          full_name: fullName,
        });
        void trackEvent('signup_completed', {}, data.user.id);
        showMessage(`Hola, ${cleanFirst || 'bienvenida'}`);
      } else {
        void trackEvent('signup_completed', { pending_email_confirm: true }, data.user?.id ?? null);
        showMessage('Revisa tu correo para confirmar tu cuenta');
      }
      return {};
    },
    [loadUserData, showMessage]
  );

  const resetToGuest = useCallback(
    (message: string) => {
      setProfile(createDefaultGuestProfile(true, 'Sofía'));
      setGarments(STARTER_GARMENTS);
      setOutfits(STARTER_OUTFITS);
      setWearLogs(buildStarterWearLogs(STARTER_OUTFITS.map((o) => o.id)));
      showMessage(message);
    },
    [setProfile, setGarments, setOutfits, setWearLogs, showMessage]
  );

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    resetToGuest('Sesión cerrada');
  }, [resetToGuest]);

  const continueAsGuest = useCallback(async () => {
    resetToGuest('Clóset listo para probar');
  }, [resetToGuest]);

  const completeOnboarding = useCallback(
    async (archetype: string, extra?: Partial<OnboardingAnswers>) => {
      if (!profile) return;
      const anonId = profile.anonId ?? (await getOrCreateAnonId());
      const nextCity = extra?.city ?? profile.city;
      const nextCountry = extra?.country ?? profile.country;
      const nextOccupation = extra?.occupation ?? profile.occupation;
      const nextDressCode = extra?.dressCode ?? profile.dressCode;
      const nextContextTags = extra?.contextTags ?? profile.contextTags;
      const nextReferral = extra?.referralSource ?? profile.referralSource;

      setProfile({
        ...profile,
        anonId,
        archetype,
        city: nextCity,
        country: nextCountry,
        occupation: nextOccupation,
        dressCode: nextDressCode,
        contextTags: nextContextTags,
        referralSource: nextReferral,
        onboardingCompleted: true,
      });
      setMood(archetype);

      const answers: OnboardingAnswers = {
        archetype,
        country: nextCountry,
        city: nextCity,
        occupation: nextOccupation,
        dressCode: nextDressCode,
        contextTags: nextContextTags,
        referralSource: nextReferral,
      };
      void syncOnboardingProfile(anonId, answers, profile.id);
      void trackEvent(
        'onboarding_completed',
        {
          archetype,
          country: nextCountry ?? null,
          city: nextCity.name,
          occupation: nextOccupation ?? null,
          dress_code: nextDressCode ?? null,
          context_tags: nextContextTags ?? [],
          referral_source: nextReferral ?? null,
        },
        profile.id
      );

      if (!profile.isGuest && supabase) {
        await supabase
          .from('profiles')
          .update({ archetype, onboarding_completed: true })
          .eq('id', profile.id);

        void supabase
          .from('profiles')
          .update({
            anon_id: anonId,
            country: nextCountry ?? null,
            occupation: nextOccupation ?? null,
            dress_code: nextDressCode ?? null,
            context_tags: nextContextTags ?? [],
            referral_source: nextReferral ?? null,
          })
          .eq('id', profile.id)
          .then(
            () => {},
            () => {}
          );

        const { count } = await supabase
          .from('garments')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', profile.id);

        if ((count ?? 0) === 0) {
          const rows = STARTER_GARMENTS.map((g) => ({
            user_id: profile.id,
            name: g.name,
            category: g.category,
            slot: g.slot,
            color: g.color,
            color_hex: g.colorHex,
            svg_key: g.svgKey,
            source: 'starter',
            warmth_level: g.warmthLevel,
            style_tags: g.styleTags,
            wear_count: 0,
          }));
          const { data: inserted } = await supabase.from('garments').insert(rows).select('*');
          if (inserted && inserted.length > 0) {
            const mapped: Garment[] = inserted.map((r: Record<string, any>) => ({
              id: r.id,
              name: r.name,
              category: r.category,
              slot: r.slot,
              color: r.color,
              colorHex: r.color_hex,
              svgKey: r.svg_key,
              source: r.source,
              warmthLevel: r.warmth_level,
              styleTags: r.style_tags ?? [],
              wearCount: r.wear_count ?? 0,
            }));
            setGarments(mapped);
            setEquipped(
              equippedFromKeys(
                mapped,
                MOOD_EQUIPPED_KEYS[archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']
              )
            );
          }
        }
      } else {
        setEquipped(
          equippedFromKeys(
            garments,
            MOOD_EQUIPPED_KEYS[archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']
          )
        );
      }
      showMessage(`Estilo ${archetype} listo`);
    },
    [profile, garments, setProfile, setMood, setGarments, setEquipped, showMessage]
  );

  return {
    signIn,
    signInWithGoogle,
    signUp,
    signOut,
    continueAsGuest,
    completeOnboarding,
  };
}
