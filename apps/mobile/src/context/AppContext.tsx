import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ProfileIdentityPatch,
  useAuthActions,
  useClosetActions,
  useGarmentActions,
  useProfileActions,
} from '../hooks';
import { getOrCreateAnonId, trackEvent } from '../lib/analytics';
import { fetchWeather } from '../lib/api';
import { toIsoDate } from '../lib/formatters';
import {
  buildDefaultWeather,
  CITY_PRESETS,
  MOOD_EQUIPPED_KEYS,
  STARTER_GARMENTS,
  STARTER_OUTFITS,
} from '../lib/starterCloset';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  buildStarterWearLogs,
  createDefaultGuestProfile,
  CURRENT_STARTER_VERSION,
  equipFromGarments,
  equippedFromKeys,
  loadUserWardrobeFromSupabase,
  readLocalSnapshot,
  writeLocalSnapshot,
} from '../services';
import type {
  CityPreset,
  EquippedMap,
  Garment,
  OnboardingAnswers,
  Outfit,
  PhotoCandidate,
  Profile,
  SwipeLane,
  WeatherData,
} from '../types/models';

interface AppContextValue {
  ready: boolean;
  profile: Profile | null;
  garments: Garment[];
  outfits: Outfit[];
  wearLogs: Record<string, string>;
  loggedDays: string[];
  equipped: EquippedMap;
  lockedSlots: Set<string>;
  mood: string;
  weather: WeatherData;
  statusMessage: string | null;
  isSupabaseReady: boolean;

  clearStatusMessage: () => void;
  showMessage: (msg: string) => void;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signUp: (email: string, password: string, firstName: string, lastName?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  continueAsGuest: () => Promise<void>;
  completeOnboarding: (archetype: string, extra?: Partial<OnboardingAnswers>) => Promise<void>;
  applyMood: (mood: string) => void;
  stepLane: (lane: SwipeLane, dir: -1 | 1) => void;
  equipGarment: (garmentId: string) => void;
  toggleAccessory: (slot: 'bag' | 'glasses') => void;
  toggleLock: (lane: SwipeLane) => void;
  shuffleRecommendation: () => Promise<void>;
  saveTodayOutfit: (title?: string) => Promise<void>;
  toggleFavoriteOutfit: (outfitId: string) => Promise<void>;
  tryOutfitOnAvatar: (outfitId: string) => void;
  assignOutfitToDay: (dateIso: string, outfitId: string) => Promise<void>;
  toggleDayLogged: (dateIso: string, outfitId: string) => Promise<void>;
  addGarmentsFromPhoto: (
    photoUri: string,
    candidates: PhotoCandidate[],
    options?: { equipImmediately?: boolean }
  ) => Promise<number>;
  updateGarment: (id: string, patch: Partial<Garment>) => Promise<void>;
  logGarmentWear: (id: string) => Promise<void>;
  deleteGarment: (id: string) => Promise<void>;
  toggleFavoriteGarment: (id: string) => void;
  updateCity: (city: CityPreset) => Promise<void>;
  toggleReminder: () => Promise<void>;
  refreshWeather: () => Promise<void>;
  updateProfileIdentity: (patch: ProfileIdentityPatch) => Promise<void>;
  updateProfileAvatar: (uri: string, base64?: string | null) => Promise<void>;
  updateAccountEmail: (newEmail: string) => Promise<{ error?: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [garments, setGarments] = useState<Garment[]>(STARTER_GARMENTS);
  const [outfits, setOutfits] = useState<Outfit[]>(STARTER_OUTFITS);
  const [wearLogs, setWearLogs] = useState<Record<string, string>>({});
  const [loggedDays, setLoggedDays] = useState<string[]>([]);
  const [equipped, setEquipped] = useState<EquippedMap>(() =>
    equippedFromKeys(STARTER_GARMENTS, MOOD_EQUIPPED_KEYS['Casual Chic'])
  );
  const [lockedSlots, setLockedSlots] = useState<Set<string>>(new Set());
  const [mood, setMood] = useState('Casual Chic');
  const [weather, setWeather] = useState<WeatherData>(() =>
    buildDefaultWeather(CITY_PRESETS[0].name)
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const openTrackedRef = useRef(false);

  const showMessage = useCallback((msg: string) => setStatusMessage(msg), []);
  const clearStatusMessage = useCallback(() => setStatusMessage(null), []);

  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 2300);
    return () => clearTimeout(t);
  }, [statusMessage]);

  const loadSupabaseDataForUser = useCallback(
    async (userId: string, email?: string | null, metadata?: Record<string, any> | null) => {
      const hydrated = await loadUserWardrobeFromSupabase(userId, email, metadata);
      if (!hydrated) return;
      setProfile(hydrated.profile);
      setGarments(hydrated.garments);
      setOutfits(hydrated.outfits);
      setEquipped(hydrated.equipped);
      setWearLogs(hydrated.wearLogs);
      setWeather(hydrated.weather);
    },
    []
  );

  // Boot: restore authenticated session or local guest snapshot
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (supabase) {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user && mounted) {
            await loadSupabaseDataForUser(
              data.session.user.id,
              data.session.user.email,
              data.session.user.user_metadata
            );
            return;
          }
        }
        const saved = await readLocalSnapshot();
        if (saved && saved.profile && mounted) {
          setProfile(saved.profile);
          const upgraded = saved.starterVersion !== CURRENT_STARTER_VERSION;
          const userPhotos = (saved.garments ?? []).filter((x) => x.source === 'photo');
          const userOutfits = (saved.outfits ?? []).filter((x) => !x.id.startsWith('st-'));
          const g = upgraded
            ? [...userPhotos, ...STARTER_GARMENTS]
            : saved.garments.length
              ? saved.garments
              : STARTER_GARMENTS;
          const o = upgraded
            ? userOutfits.length
              ? userOutfits
              : STARTER_OUTFITS
            : saved.outfits.length
              ? saved.outfits
              : STARTER_OUTFITS;
          const logs = Object.keys(saved.wearLogs ?? {}).length
            ? saved.wearLogs
            : buildStarterWearLogs(o.map((x) => x.id));
          const todayIso = toIsoDate();
          const initialLogged = Array.isArray(saved.loggedDays)
            ? saved.loggedDays
            : Object.keys(logs).filter((d) => d < todayIso);
          setGarments(g);
          setOutfits(o);
          setWearLogs(logs);
          setLoggedDays(initialLogged);
          setMood(saved.profile.archetype || 'Casual Chic');
          const nextEq = equippedFromKeys(
            g,
            MOOD_EQUIPPED_KEYS[saved.profile.archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']
          );
          setEquipped(Object.values(nextEq).some(Boolean) ? nextEq : equipFromGarments(g));
          const w = await fetchWeather(saved.profile.city);
          if (mounted) setWeather(w);
        } else if (mounted) {
          const logs = buildStarterWearLogs(STARTER_OUTFITS.map((x) => x.id));
          const todayIso = toIsoDate();
          setProfile(createDefaultGuestProfile(false, 'Invitada'));
          setGarments(STARTER_GARMENTS);
          setOutfits(STARTER_OUTFITS);
          setWearLogs(logs);
          setLoggedDays(Object.keys(logs).filter((d) => d < todayIso));
          const w = await fetchWeather(CITY_PRESETS[0]);
          if (mounted) setWeather(w);
        }
      } finally {
        if (mounted) setReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadSupabaseDataForUser]);

  // Persist local guest mode changes
  useEffect(() => {
    if (!ready || !profile || !profile.isGuest) return;
    void writeLocalSnapshot({
      starterVersion: CURRENT_STARTER_VERSION,
      profile,
      garments,
      outfits,
      wearLogs,
      loggedDays,
    });
  }, [ready, profile, garments, outfits, wearLogs, loggedDays]);

  // Attach persistent anonymous ID and fire single app_opened event
  useEffect(() => {
    if (!ready || openTrackedRef.current) return;
    openTrackedRef.current = true;
    (async () => {
      const anonId = await getOrCreateAnonId();
      if (profile && !profile.anonId) {
        setProfile((prev) => (prev ? { ...prev, anonId } : prev));
      }
      await trackEvent(
        'app_opened',
        {
          is_guest: Boolean(profile?.isGuest ?? true),
          onboarding_completed: Boolean(profile?.onboardingCompleted),
          country: profile?.country ?? null,
          city: profile?.city.name ?? null,
        },
        profile?.id
      );
    })();
  }, [ready, profile]);

  // Listen for OAuth redirects and auth state transitions
  useEffect(() => {
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        await loadSupabaseDataForUser(
          session.user.id,
          session.user.email,
          session.user.user_metadata
        );
        const first = String(
          session.user.user_metadata?.given_name ??
            session.user.user_metadata?.first_name ??
            session.user.user_metadata?.full_name ??
            ''
        )
          .trim()
          .split(/\s+/)[0];
        if (first) showMessage(`Hola, ${first}`);
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [loadSupabaseDataForUser, showMessage]);

  const authActions = useAuthActions({
    profile,
    garments,
    setProfile,
    setGarments,
    setOutfits,
    setWearLogs,
    setEquipped,
    setMood,
    loadUserData: loadSupabaseDataForUser,
    showMessage,
  });

  const closetActions = useClosetActions({
    profile,
    garments,
    outfits,
    wearLogs,
    loggedDays,
    equipped,
    lockedSlots,
    mood,
    weather,
    setOutfits,
    setWearLogs,
    setLoggedDays,
    setEquipped,
    setLockedSlots,
    setMood,
    showMessage,
  });

  const garmentActions = useGarmentActions({
    profile,
    garments,
    mood,
    setGarments,
    setEquipped,
    showMessage,
  });

  const profileActions = useProfileActions({
    profile,
    setProfile,
    setWeather,
    setMood,
    showMessage,
  });

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      profile,
      garments,
      outfits,
      wearLogs,
      loggedDays,
      equipped,
      lockedSlots,
      mood,
      weather,
      statusMessage,
      isSupabaseReady: isSupabaseConfigured,
      clearStatusMessage,
      showMessage,
      ...authActions,
      ...closetActions,
      ...garmentActions,
      ...profileActions,
    }),
    [
      ready,
      profile,
      garments,
      outfits,
      wearLogs,
      loggedDays,
      equipped,
      lockedSlots,
      mood,
      weather,
      statusMessage,
      clearStatusMessage,
      showMessage,
      authActions,
      closetActions,
      garmentActions,
      profileActions,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
