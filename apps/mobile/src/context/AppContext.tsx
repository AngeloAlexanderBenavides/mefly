import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { getOrCreateAnonId, syncOnboardingProfile, trackEvent } from '../lib/analytics';
import { fetchDailyRecommendation, fetchWeather } from '../lib/api';
import {
  buildDefaultWeather,
  CITY_PRESETS,
  EMPTY_EQUIPPED,
  MOOD_EQUIPPED_KEYS,
  STARTER_GARMENTS,
  STARTER_OUTFITS,
} from '../lib/starterCloset';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  CityPreset,
  EquippedMap,
  Garment,
  GarmentCategory,
  GarmentSeason,
  GarmentSlot,
  LaundryStatus,
  OnboardingAnswers,
  Outfit,
  PhotoCandidate,
  Profile,
  SwipeLane,
  WeatherData,
} from '../types/models';

const LOCAL_STATE_KEY = 'me_fly_local_state_v1';
const CURRENT_STARTER_VERSION = 2;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CATEGORY_TO_SLOT: Record<GarmentCategory, GarmentSlot> = {
  Tops: 'torso',
  Abrigos: 'outer',
  Inferiores: 'legs',
  Vestidos: 'dress',
  Calzado: 'shoes',
  Accesorios: 'bag',
};

function isDbUuid(id: string): boolean {
  return UUID_RE.test(id);
}

async function dataUrlToBlob(
  dataUrl: string
): Promise<{ blob: Blob; contentType: string; ext: string } | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return null;
  const contentType = match[1].toLowerCase();
  const base64 = match[2];
  const ext = contentType.includes('webp')
    ? 'webp'
    : contentType.includes('png')
      ? 'png'
      : 'jpg';
  try {
    if (Platform.OS === 'web' && typeof atob === 'function') {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return { blob: new Blob([bytes], { type: contentType }), contentType, ext };
    }
    const resp = await fetch(dataUrl);
    const blob = await resp.blob();
    return { blob, contentType, ext };
  } catch {
    return null;
  }
}

async function uploadCutoutForUser(
  userId: string,
  cutoutDataUrl: string | null | undefined,
  idx: number
): Promise<string | null> {
  if (!supabase || !cutoutDataUrl || !cutoutDataUrl.startsWith('data:image/')) return null;
  const parsed = await dataUrlToBlob(cutoutDataUrl);
  if (!parsed) return null;
  const rand = Math.random().toString(36).slice(2, 7);
  const path = `${userId}/garments/${Date.now()}-${idx}-${rand}.${parsed.ext}`;
  const { error } = await supabase.storage
    .from('wardrobe')
    .upload(path, parsed.blob, { contentType: parsed.contentType, upsert: false });
  return error ? null : path;
}

async function uploadAvatarForUser(
  userId: string,
  dataUrlOrUri: string
): Promise<{ path: string; signedUrl: string | null } | null> {
  if (!supabase || !dataUrlOrUri) return null;
  let blob: Blob | null = null;
  let contentType = 'image/jpeg';
  if (dataUrlOrUri.startsWith('data:image/')) {
    const parsed = await dataUrlToBlob(dataUrlOrUri);
    if (!parsed) return null;
    blob = parsed.blob;
    contentType = parsed.contentType;
  } else {
    try {
      const resp = await fetch(dataUrlOrUri);
      blob = await resp.blob();
      if (blob.type && blob.type.startsWith('image/')) {
        contentType = blob.type;
      }
    } catch {
      return null;
    }
  }
  const path = `${userId}/avatar.jpg`;
  const { error } = await supabase.storage
    .from('wardrobe')
    .upload(path, blob, { contentType, upsert: true });
  if (error) return null;
  const { data: sData } = await supabase.storage
    .from('wardrobe')
    .createSignedUrl(path, 3600);
  const signedUrl = sData?.signedUrl ? `${sData.signedUrl}&v=${Date.now()}` : null;
  return { path, signedUrl };
}

function equipFromGarments(list: Garment[]): EquippedMap {
  const next: EquippedMap = { ...EMPTY_EQUIPPED };
  for (const g of list) {
    if (!next[g.slot]) {
      next[g.slot] = g.id;
    }
  }
  if (next.torso || next.legs) {
    next.dress = null;
  }
  return next;
}

interface LocalSnapshot {
  starterVersion?: number;
  profile: Profile | null;
  garments: Garment[];
  outfits: Outfit[];
  wearLogs: Record<string, string>; // yyyy-mm-dd -> outfitId
  loggedDays?: string[]; // yyyy-mm-dd[] marked as worn
}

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
  updateProfileIdentity: (patch: {
    firstName?: string;
    lastName?: string;
    archetype?: string;
    occupation?: string;
    dressCode?: string;
    contextTags?: string[];
    country?: string;
    city?: CityPreset;
    isPublicProfile?: boolean;
    reminderTime?: string;
    reminderEnabled?: boolean;
  }) => Promise<void>;
  updateProfileAvatar: (uri: string, base64?: string | null) => Promise<void>;
  updateAccountEmail: (newEmail: string) => Promise<{ error?: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

function equippedFromKeys(garments: Garment[], keys: Record<keyof EquippedMap, string | null>): EquippedMap {
  const map: EquippedMap = { ...EMPTY_EQUIPPED };
  (Object.keys(keys) as Array<keyof EquippedMap>).forEach((slot) => {
    const k = keys[slot];
    if (!k) {
      map[slot] = null;
      return;
    }
    const found = garments.find((g) => g.svgKey === k && (g.slot === slot || (slot === 'torso' && g.slot === 'torso')));
    map[slot] = found ? found.id : null;
  });
  return map;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

async function readLocal(): Promise<LocalSnapshot | null> {
  try {
    const raw = Platform.OS === 'web'
      ? (typeof window !== 'undefined' ? window.localStorage.getItem(LOCAL_STATE_KEY) : null)
      : await AsyncStorage.getItem(LOCAL_STATE_KEY);
    return raw ? (JSON.parse(raw) as LocalSnapshot) : null;
  } catch {
    return null;
  }
}

async function writeLocal(snapshot: LocalSnapshot): Promise<void> {
  try {
    const raw = JSON.stringify(snapshot);
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.localStorage.setItem(LOCAL_STATE_KEY, raw);
    } else {
      await AsyncStorage.setItem(LOCAL_STATE_KEY, raw);
    }
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function buildStarterWearLogs(outfitIds: string[]): Record<string, string> {
  const logs: Record<string, string> = {};
  const today = new Date();
  for (let offset = -1; offset <= 3; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const iso = d.toISOString().slice(0, 10);
    if (outfitIds.length > 0) {
      logs[iso] = outfitIds[(offset + 5) % outfitIds.length];
    }
  }
  return logs;
}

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
  const [weather, setWeather] = useState<WeatherData>(() => buildDefaultWeather(CITY_PRESETS[0].name));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const openTrackedRef = useRef(false);

  const showMessage = useCallback((msg: string) => {
    setStatusMessage(msg);
  }, []);

  const clearStatusMessage = useCallback(() => {
    setStatusMessage(null);
  }, []);

  // Auto-hide toast after 2.3s
  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 2300);
    return () => clearTimeout(t);
  }, [statusMessage]);

  const loadSupabaseDataForUser = useCallback(
    async (userId: string, email?: string | null, metadata?: Record<string, any> | null) => {
      if (!supabase) return;

      const { data: profRow } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      const metaFirst = String(metadata?.first_name ?? metadata?.given_name ?? '').trim();
      const metaLast = String(metadata?.last_name ?? metadata?.family_name ?? '').trim();
      const metaFull = String(metadata?.full_name ?? metadata?.name ?? '').trim();

      const firstName =
        String(profRow?.first_name ?? '').trim() ||
        metaFirst ||
        (metaFull ? metaFull.split(/\s+/)[0] : '') ||
        String(profRow?.display_name ?? '').trim().split(/\s+/)[0] ||
        (email ? email.split('@')[0] : 'Invitada');

      const lastName = String(profRow?.last_name ?? '').trim() || metaLast || undefined;
      const displayName =
        String(profRow?.display_name ?? '').trim() ||
        metaFull ||
        [firstName, lastName].filter(Boolean).join(' ') ||
        firstName;

      const localSaved = await readLocal();
      let avatarPath: string | null = profRow?.avatar_path ?? null;
      let avatarUrl: string | null = null;
      if (avatarPath) {
        const { data: sAvatar } = await supabase.storage
          .from('wardrobe')
          .createSignedUrl(avatarPath, 3600);
        avatarUrl = sAvatar?.signedUrl ?? null;
      } else if (
        localSaved?.profile?.avatarUrl &&
        localSaved.profile.avatarUrl.startsWith('data:image/')
      ) {
        const migratedAvatar = await uploadAvatarForUser(
          userId,
          localSaved.profile.avatarUrl
        );
        if (migratedAvatar) {
          avatarPath = migratedAvatar.path;
          avatarUrl = migratedAvatar.signedUrl ?? localSaved.profile.avatarUrl;
          await supabase
            .from('profiles')
            .update({ avatar_path: avatarPath, updated_at: new Date().toISOString() })
            .eq('id', userId);
        }
      }

      const loadedProfile: Profile = {
        id: userId,
        email: email ?? null,
        displayName,
        firstName,
        lastName,
        archetype: profRow?.archetype ?? 'Casual Chic',
        country: profRow?.country ?? undefined,
        occupation: profRow?.occupation ?? undefined,
        dressCode: profRow?.dress_code ?? undefined,
        contextTags: Array.isArray(profRow?.context_tags) ? profRow.context_tags : undefined,
        referralSource: profRow?.referral_source ?? undefined,
        city: {
          name: profRow?.city_name ?? 'Quito',
          lat: Number(profRow?.city_lat ?? -0.1807),
          lon: Number(profRow?.city_lon ?? -78.4678),
        },
        onboardingCompleted: Boolean(profRow?.onboarding_completed),
        reminderEnabled: Boolean(profRow?.reminder_enabled ?? true),
        reminderTime:
          typeof profRow?.reminder_time === 'string' && profRow.reminder_time
            ? profRow.reminder_time
            : '07:30',
        isGuest: false,
        avatarPath,
        avatarUrl,
        isPublicProfile: profRow?.is_public_profile ?? true,
        publicSlug:
          typeof profRow?.public_slug === 'string' && profRow.public_slug
            ? profRow.public_slug
            : undefined,
      };
      setProfile(loadedProfile);

    const { data: gRows } = await supabase
      .from('garments')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    const mappedGarments: Garment[] = await Promise.all(
      (gRows ?? []).map(async (r: Record<string, any>) => {
        let signedUrl: string | null = null;
        if (r.storage_path) {
          const { data: sData } = await supabase!.storage
            .from('wardrobe')
            .createSignedUrl(r.storage_path, 3600);
          signedUrl = sData?.signedUrl ?? null;
        }
        return {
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
          isFavorite: Boolean(r.is_favorite),
          laundryStatus: (r.laundry_status === 'laundry' ? 'laundry' : 'clean') as LaundryStatus,
          season: (['all', 'warm', 'mild', 'cold'].includes(r.season) ? r.season : 'all') as GarmentSeason,
          brand: r.brand ?? undefined,
          notes: r.notes ?? undefined,
          storagePath: r.storage_path,
          sourcePhotoId: r.source_photo_id,
          imageUrl: signedUrl,
        } as Garment;
      })
    );

    // Auto-migrate guest garments extracted from photos into the user's private Supabase wardrobe
    const guestPhotos = (localSaved?.garments ?? []).filter(
      (lg) => lg.source === 'photo'
    );
    if (guestPhotos.length > 0) {
      const existingKeys = new Set(
        mappedGarments.map((mg) => `${mg.name.trim().toLowerCase()}|${mg.slot}`)
      );
      const pendingMigration = guestPhotos.filter(
        (lg) => !existingKeys.has(`${lg.name.trim().toLowerCase()}|${lg.slot}`)
      );
      if (pendingMigration.length > 0) {
        const storagePaths = await Promise.all(
          pendingMigration.map((lg, idx) =>
            uploadCutoutForUser(userId, lg.imageUrl, idx)
          )
        );
        const rowsToInsert = pendingMigration.map((lg, idx) => ({
          user_id: userId,
          name: lg.name,
          category: lg.category,
          slot: lg.slot,
          color: lg.color,
          color_hex: lg.colorHex,
          svg_key: lg.svgKey,
          storage_path: storagePaths[idx],
          source: 'photo',
          warmth_level: lg.warmthLevel ?? 2,
          style_tags: lg.styleTags ?? [loadedProfile.archetype],
          wear_count: lg.wearCount ?? 1,
          is_favorite: Boolean(lg.isFavorite),
          laundry_status: lg.laundryStatus ?? 'clean',
          season: lg.season ?? 'all',
          brand: lg.brand ?? null,
          notes: lg.notes ?? null,
        }));
        const { data: migrated } = await supabase
          .from('garments')
          .insert(rowsToInsert)
          .select('*');
        if (migrated && migrated.length > 0) {
          const migratedGarments: Garment[] = await Promise.all(
            migrated.map(async (r: Record<string, any>, idx: number) => {
              let signedUrl: string | null = null;
              if (r.storage_path) {
                const { data: sData } = await supabase!.storage
                  .from('wardrobe')
                  .createSignedUrl(r.storage_path, 3600);
                signedUrl = sData?.signedUrl ?? null;
              }
              return {
                id: r.id,
                name: r.name,
                category: r.category,
                slot: r.slot,
                color: r.color,
                colorHex: r.color_hex,
                svgKey: r.svg_key,
                source: 'photo',
                warmthLevel: r.warmth_level,
                styleTags: r.style_tags ?? [],
                wearCount: r.wear_count ?? 1,
                isFavorite: Boolean(r.is_favorite),
                laundryStatus: (r.laundry_status === 'laundry' ? 'laundry' : 'clean') as LaundryStatus,
                season: (['all', 'warm', 'mild', 'cold'].includes(r.season) ? r.season : 'all') as GarmentSeason,
                brand: r.brand ?? undefined,
                notes: r.notes ?? undefined,
                storagePath: r.storage_path,
                imageUrl: signedUrl ?? pendingMigration[idx]?.imageUrl ?? null,
              } as Garment;
            })
          );
          mappedGarments.unshift(...migratedGarments);
        }
      }
      // Clear migrated guest photo garments so subsequent logins never duplicate
      if (localSaved) {
        await writeLocal({
          ...localSaved,
          starterVersion: CURRENT_STARTER_VERSION,
          garments: localSaved.garments.filter((lg) => lg.source !== 'photo'),
        });
      }
    }

    const { data: oRows } = await supabase
      .from('outfits')
      .select('*, outfit_garments(garment_id)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (mappedGarments.length > 0) {
      setGarments(mappedGarments);
      setEquipped(equipFromGarments(mappedGarments));
      if (oRows && oRows.length > 0) {
        const mappedOutfits: Outfit[] = oRows.map((r: Record<string, any>) => ({
          id: r.id,
          title: r.title,
          styleLabel: r.style_label,
          kind: r.kind,
          isFavorite: Boolean(r.is_favorite),
          weatherTempC: r.weather_temp_c,
          weatherCondition: r.weather_condition,
          createdAt: r.created_at,
          itemIds: (r.outfit_garments ?? []).map((og: { garment_id: string }) => og.garment_id),
        }));
        setOutfits(mappedOutfits);
      } else {
        const eq = equipFromGarments(mappedGarments);
        const eqIds = Object.values(eq).filter((v): v is string => Boolean(v));
        const synthIds = eqIds.length > 0 ? eqIds : mappedGarments.slice(0, 4).map((g) => g.id);
        setOutfits([
          {
            id: `auto-look-${userId.slice(0, 8)}`,
            title: 'Tu look actual',
            styleLabel: loadedProfile.archetype || 'Casual Chic',
            kind: 'ootd',
            isFavorite: true,
            itemIds: synthIds,
          },
        ]);
      }
    } else {
      setGarments(STARTER_GARMENTS);
      setEquipped(
        equippedFromKeys(
          STARTER_GARMENTS,
          MOOD_EQUIPPED_KEYS[loadedProfile.archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']
        )
      );
      setOutfits(STARTER_OUTFITS);
    }

    const { data: wRows } = await supabase
      .from('wear_logs')
      .select('worn_on, outfit_id')
      .eq('user_id', userId);

    const logMap: Record<string, string> = {};
    (wRows ?? []).forEach((w: Record<string, any>) => {
      logMap[w.worn_on] = w.outfit_id;
    });
    setWearLogs(logMap);

    const liveWeather = await fetchWeather(loadedProfile.city);
    setWeather(liveWeather);
  }, []);

  // Boot: restore Supabase session or local snapshot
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
            if (mounted) setReady(true);
            return;
          }
        }
        const saved = await readLocal();
        if (saved && saved.profile && mounted) {
          setProfile(saved.profile);
          let g: Garment[];
          let o: Outfit[];
          if (saved.starterVersion !== CURRENT_STARTER_VERSION) {
            const userPhotos = (saved.garments ?? []).filter((x) => x.source === 'photo');
            g = [...userPhotos, ...STARTER_GARMENTS];
            const userOutfits = (saved.outfits ?? []).filter((x) => !x.id.startsWith('st-'));
            o = userOutfits.length ? userOutfits : STARTER_OUTFITS;
          } else {
            g = saved.garments.length ? saved.garments : STARTER_GARMENTS;
            o = saved.outfits.length ? saved.outfits : STARTER_OUTFITS;
          }
          const logs = Object.keys(saved.wearLogs ?? {}).length ? saved.wearLogs : buildStarterWearLogs(o.map((x) => x.id));
          const todayIso = getTodayIso();
          const initialLogged = Array.isArray(saved.loggedDays)
            ? saved.loggedDays
            : Object.keys(logs).filter((d) => d < todayIso);
          setGarments(g);
          setOutfits(o);
          setWearLogs(logs);
          setLoggedDays(initialLogged);
          setMood(saved.profile.archetype || 'Casual Chic');
          const nextEq = equippedFromKeys(g, MOOD_EQUIPPED_KEYS[saved.profile.archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']);
          const hasAnyEq = Object.values(nextEq).some(Boolean);
          setEquipped(hasAnyEq ? nextEq : equipFromGarments(g));
          const w = await fetchWeather(saved.profile.city);
          if (mounted) setWeather(w);
        } else if (mounted) {
          // Friendly first-launch guest profile ready to explore immediately
          const defaultProfile: Profile = {
            id: 'local-guest',
            displayName: 'Invitada',
            firstName: 'Invitada',
            archetype: 'Casual Chic',
            city: CITY_PRESETS[0],
            onboardingCompleted: false,
            reminderEnabled: true,
            isGuest: true,
          };
          const logs = buildStarterWearLogs(STARTER_OUTFITS.map((x) => x.id));
          const todayIso = getTodayIso();
          setProfile(defaultProfile);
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

  // Persist local mode changes
  useEffect(() => {
    if (!ready || !profile || !profile.isGuest) return;
    writeLocal({
      starterVersion: CURRENT_STARTER_VERSION,
      profile,
      garments,
      outfits,
      wearLogs,
      loggedDays,
    });
  }, [ready, profile, garments, outfits, wearLogs, loggedDays]);

  // Attach persistent anonymous ID and fire single app_opened telemetry event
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

  const refreshWeather = useCallback(async () => {
    const city = profile?.city ?? CITY_PRESETS[0];
    const w = await fetchWeather(city);
    setWeather(w);
  }, [profile]);

  // Listen for OAuth redirects (Google) and auth state transitions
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
        if (first) showMessage(`Hola, ${first} ✨`);
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [loadSupabaseDataForUser, showMessage]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Conecta tus claves de Supabase en Vercel para iniciar sesión.' };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      await loadSupabaseDataForUser(data.user.id, data.user.email, data.user.user_metadata);
      void trackEvent('signin_completed', {}, data.user.id);
      const first = String(data.user.user_metadata?.first_name ?? data.user.user_metadata?.given_name ?? '').trim();
      showMessage(first ? `Hola, ${first} ✨` : 'Sesión iniciada');
    }
    return {};
  }, [loadSupabaseDataForUser, showMessage]);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      return { error: 'Conecta tus claves de Supabase en Vercel para activar Google.' };
    }
    const redirectTo =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? window.location.origin
        : 'mefly://auth';
    void trackEvent('oauth_google_started', { platform: Platform.OS });
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signUp = useCallback(async (email: string, password: string, firstName: string, lastName = '') => {
    if (!supabase) return { error: 'Conecta tus claves de Supabase en Vercel para crear tu cuenta.' };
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
      await supabase
        .from('profiles')
        .update({ display_name: fullName })
        .eq('id', data.user.id);
      void supabase
        .from('profiles')
        .update({ first_name: cleanFirst || null, last_name: cleanLast || null })
        .eq('id', data.user.id)
        .then(() => {}, () => {});
      await loadSupabaseDataForUser(data.user.id, data.user.email, {
        first_name: cleanFirst,
        last_name: cleanLast,
        full_name: fullName,
      });
      void trackEvent('signup_completed', {}, data.user.id);
      showMessage(`Hola, ${cleanFirst || 'bienvenida'} ✨`);
    } else {
      void trackEvent('signup_completed', { pending_email_confirm: true }, data.user?.id ?? null);
      showMessage('Revisa tu correo para confirmar tu cuenta');
    }
    return {};
  }, [loadSupabaseDataForUser, showMessage]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setProfile({
      id: 'local-guest',
      displayName: 'Sofía',
      archetype: 'Casual Chic',
      city: CITY_PRESETS[0],
      onboardingCompleted: true,
      reminderEnabled: true,
      isGuest: true,
    });
    setGarments(STARTER_GARMENTS);
    setOutfits(STARTER_OUTFITS);
    setWearLogs(buildStarterWearLogs(STARTER_OUTFITS.map((o) => o.id)));
    showMessage('Modo local activo');
  }, [showMessage]);

  const continueAsGuest = useCallback(async () => {
    const guest: Profile = {
      id: 'local-guest',
      displayName: 'Sofía',
      archetype: 'Casual Chic',
      city: CITY_PRESETS[0],
      onboardingCompleted: true,
      reminderEnabled: true,
      isGuest: true,
    };
    setProfile(guest);
    setGarments(STARTER_GARMENTS);
    setOutfits(STARTER_OUTFITS);
    setWearLogs(buildStarterWearLogs(STARTER_OUTFITS.map((o) => o.id)));
    showMessage('Modo local listo para probar');
  }, [showMessage]);

  const completeOnboarding = useCallback(async (archetype: string, extra?: Partial<OnboardingAnswers>) => {
    if (!profile) return;
    const anonId = profile.anonId ?? (await getOrCreateAnonId());
    const nextCity = extra?.city ?? profile.city;
    const nextCountry = extra?.country ?? profile.country;
    const nextOccupation = extra?.occupation ?? profile.occupation;
    const nextDressCode = extra?.dressCode ?? profile.dressCode;
    const nextContextTags = extra?.contextTags ?? profile.contextTags;
    const nextReferral = extra?.referralSource ?? profile.referralSource;

    const updated: Profile = {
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
    };
    setProfile(updated);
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

      // Best-effort update of extended columns (safe even before migration 0002)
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
        .then(() => {}, () => {});

      // Seed starter closet once if user has zero garments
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
          setEquipped(equippedFromKeys(mapped, MOOD_EQUIPPED_KEYS[archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']));
        }
      }
    } else {
      setEquipped(equippedFromKeys(garments, MOOD_EQUIPPED_KEYS[archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']));
    }
    showMessage(`Estilo ${archetype} listo`);
  }, [profile, garments, showMessage]);

  const applyMood = useCallback((nextMood: string) => {
    setMood(nextMood);
    const presetKeys = MOOD_EQUIPPED_KEYS[nextMood] ?? MOOD_EQUIPPED_KEYS['Casual Chic'];
    const nextMap = equippedFromKeys(garments, presetKeys);
    setEquipped((prev) => {
      const merged: EquippedMap = { ...nextMap };
      lockedSlots.forEach((lane) => {
        if (lane === 'torso') {
          merged.torso = prev.torso;
          merged.dress = prev.dress;
        } else {
          merged[lane as GarmentSlot] = prev[lane as GarmentSlot];
        }
      });
      return merged;
    });
  }, [garments, lockedSlots]);

  const stepLane = useCallback((lane: SwipeLane, dir: -1 | 1) => {
    if (lockedSlots.has(lane)) {
      showMessage('Prenda fijada 🔒 — desbloquéala abajo');
      return;
    }

    const options: Array<string | null> =
      lane === 'outer' || lane === 'bag'
        ? [null, ...garments.filter((g) => g.slot === lane).map((g) => g.id)]
        : lane === 'torso'
          ? garments.filter((g) => g.slot === 'torso' || g.slot === 'dress').map((g) => g.id)
          : garments.filter((g) => g.slot === lane).map((g) => g.id);

    if (options.length === 0) return;

    setEquipped((prev) => {
      const current = lane === 'torso' ? prev.dress ?? prev.torso : prev[lane];
      let idx = options.indexOf(current);
      if (idx === -1) idx = 0;
      const nextId = options[(idx + dir + options.length) % options.length];
      const next = { ...prev };

      if (lane === 'outer' || lane === 'bag') {
        next[lane] = nextId;
      } else if (lane === 'torso') {
        const picked = nextId ? garments.find((g) => g.id === nextId) : null;
        if (picked?.slot === 'dress') {
          next.dress = nextId;
          next.torso = null;
          next.legs = null;
        } else {
          next.dress = null;
          next.torso = nextId;
          if (!next.legs) {
            next.legs = garments.find((g) => g.slot === 'legs')?.id ?? null;
          }
        }
      } else {
        if (lane === 'legs' && next.dress) {
          next.dress = null;
          next.torso = garments.find((g) => g.slot === 'torso')?.id ?? null;
        }
        next[lane] = nextId;
      }

      const labelMap: Record<SwipeLane, string> = {
        outer: 'Abrigo',
        torso: 'Top',
        legs: 'Inferior',
        shoes: 'Calzado',
        bag: 'Bolso',
      };
      const chosen = nextId ? garments.find((g) => g.id === nextId) : null;
      const emptyLabel = lane === 'bag' ? 'Sin bolso' : 'Sin capa';
      showMessage(chosen ? `${labelMap[lane]}: ${chosen.name}` : `${labelMap[lane]}: ${emptyLabel}`);
      return next;
    });
  }, [garments, lockedSlots, showMessage]);

  const equipGarment = useCallback((garmentId: string) => {
    const g = garments.find((x) => x.id === garmentId);
    if (!g) return;
    setEquipped((prev) => {
      const next = { ...prev };
      if (g.slot === 'dress') {
        next.torso = null;
        next.legs = null;
      } else if (g.slot === 'torso' || g.slot === 'legs') {
        next.dress = null;
      }
      next[g.slot] = g.id;
      return next;
    });
    showMessage(`${g.name} puesto en tu Clóset`);
  }, [garments, showMessage]);

  const toggleAccessory = useCallback((slot: 'bag' | 'glasses') => {
    const first = garments.find((g) => g.slot === slot);
    if (!first) return;
    setEquipped((prev) => ({
      ...prev,
      [slot]: prev[slot] ? null : first.id,
    }));
  }, [garments]);

  const toggleLock = useCallback((lane: SwipeLane) => {
    setLockedSlots((prev) => {
      const next = new Set(prev);
      if (next.has(lane)) {
        next.delete(lane);
        showMessage('Prenda desbloqueada');
      } else {
        next.add(lane);
        showMessage('Prenda fijada 🔒');
      }
      return next;
    });
  }, [showMessage]);

  const shuffleRecommendation = useCallback(async () => {
    const remote = await fetchDailyRecommendation({
      garments,
      mood,
      weather,
      lockedSlots: Array.from(lockedSlots),
      currentEquipped: equipped,
    });

    if (remote?.equipped) {
      setEquipped(remote.equipped);
      showMessage(remote.reason || 'Nueva combinación sugerida ✨');
      return;
    }

    // Local smart fallback respecting locked slots
    const pick = (slot: GarmentSlot) => {
      const pool = garments.filter((g) => g.slot === slot);
      if (!pool.length) return null;
      return pool[Math.floor(Math.random() * pool.length)].id;
    };
    setEquipped((prev) => {
      const next = { ...prev };
      const torsoL = lockedSlots.has('torso');
      const legsL = lockedSlots.has('legs');
      const useDress = !torsoL && !legsL && !weather.flags.rain_risk && garments.some((g) => g.slot === 'dress') && Math.random() < 0.25;
      if (useDress) {
        next.dress = pick('dress');
        next.torso = null;
        next.legs = null;
      } else {
        if (!torsoL) {
          next.dress = null;
          next.torso = pick('torso');
        }
        if (!legsL && !next.dress) {
          next.legs = pick('legs');
        }
      }
      if (!lockedSlots.has('outer')) {
        const getsColdIndoors = Boolean(profile?.contextTags?.includes('Paso frío en interiores'));
        const outerChance = getsColdIndoors ? 0.85 : 0.55;
        next.outer = (weather.flags.needs_outerwear || Math.random() < outerChance) ? pick('outer') : null;
      }
      if (!lockedSlots.has('shoes')) {
        next.shoes = pick('shoes');
      }
      if (!lockedSlots.has('bag')) {
        next.bag = Math.random() < 0.72 ? pick('bag') : null;
      }
      return next;
    });
    showMessage(lockedSlots.size ? `Mezclado respetando ${lockedSlots.size} fijada(s)` : 'Nueva combinación sugerida ✨');
  }, [garments, mood, weather, lockedSlots, equipped, profile, showMessage]);

  const saveTodayOutfit = useCallback(async (title?: string) => {
    const itemIds = Object.values(equipped).filter((v): v is string => Boolean(v));
    if (!itemIds.length) {
      showMessage('Equipa al menos 1 prenda');
      return;
    }
    const todayIso = getTodayIso();
    const outfitTitle = title ?? `Hoy · ${mood}`;

    if (profile && !profile.isGuest && supabase) {
      const { data: created, error } = await supabase
        .from('outfits')
        .insert({
          user_id: profile.id,
          title: outfitTitle,
          style_label: mood,
          kind: 'ootd',
          is_favorite: true,
          weather_temp_c: weather.current.temp_c,
          weather_condition: weather.current.condition,
        })
        .select('*')
        .single();

      if (error || !created) {
        showMessage('No se pudo guardar en Supabase');
        return;
      }
      const joins = itemIds.map((gid, idx) => ({
        outfit_id: created.id,
        garment_id: gid,
        user_id: profile.id,
        layer_order: (idx + 1) * 10,
      }));
      await supabase.from('outfit_garments').insert(joins);
      await supabase.from('wear_logs').upsert(
        { user_id: profile.id, outfit_id: created.id, worn_on: todayIso },
        { onConflict: 'user_id,worn_on' }
      );

      const newOutfit: Outfit = {
        id: created.id,
        title: created.title,
        styleLabel: created.style_label,
        kind: created.kind,
        isFavorite: true,
        itemIds,
        weatherTempC: weather.current.temp_c,
        weatherCondition: weather.current.condition,
      };
      setOutfits((prev) => [newOutfit, ...prev]);
      setWearLogs((prev) => ({ ...prev, [todayIso]: created.id }));
      void trackEvent('ootd_logged', { date: todayIso, style: mood, source: 'home' }, profile.id);
      showMessage('Guardado en Supabase como tu look de hoy ✓');
      return;
    }

    const newOutfit: Outfit = {
      id: `local-o-${Date.now()}`,
      title: outfitTitle,
      styleLabel: mood,
      kind: 'ootd',
      isFavorite: true,
      itemIds,
      weatherTempC: weather.current.temp_c,
      weatherCondition: weather.current.condition,
    };
    setOutfits((prev) => [newOutfit, ...prev]);
    setWearLogs((prev) => ({ ...prev, [todayIso]: newOutfit.id }));
    void trackEvent('ootd_logged', { date: todayIso, style: mood, source: 'home' }, profile?.id);
    showMessage('Guardado como tu look de hoy ✓');
  }, [equipped, mood, profile, weather, showMessage]);

  const toggleFavoriteOutfit = useCallback(async (outfitId: string) => {
    const target = outfits.find((o) => o.id === outfitId);
    if (!target) return;
    const nextFav = !target.isFavorite;
    setOutfits((prev) => prev.map((o) => (o.id === outfitId ? { ...o, isFavorite: nextFav } : o)));
    if (profile && !profile.isGuest && supabase) {
      await supabase.from('outfits').update({ is_favorite: nextFav }).eq('id', outfitId);
    }
    showMessage(nextFav ? 'Guardado en favoritos' : 'Quitado de favoritos');
  }, [outfits, profile, showMessage]);

  const tryOutfitOnAvatar = useCallback((outfitId: string) => {
    const o = outfits.find((x) => x.id === outfitId);
    if (!o) return;
    const next: EquippedMap = { ...EMPTY_EQUIPPED };
    o.itemIds.forEach((id) => {
      const g = garments.find((x) => x.id === id);
      if (g) next[g.slot] = g.id;
    });
    setLockedSlots(new Set());
    setEquipped(next);
    setMood(o.styleLabel || 'Casual Chic');
    showMessage(`“${o.title}” colgado en tu Clóset`);
  }, [outfits, garments, showMessage]);

  const assignOutfitToDay = useCallback(async (dateIso: string, outfitId: string) => {
    setWearLogs((prev) => ({ ...prev, [dateIso]: outfitId }));
    if (profile && !profile.isGuest && supabase) {
      await supabase.from('wear_logs').upsert(
        { user_id: profile.id, outfit_id: outfitId, worn_on: dateIso },
        { onConflict: 'user_id,worn_on' }
      );
    }
    const o = outfits.find((x) => x.id === outfitId);
    showMessage(o ? `Asignado “${o.title}”` : 'Look asignado');
  }, [profile, outfits, showMessage]);

  const toggleDayLogged = useCallback(async (dateIso: string, outfitId: string) => {
    const todayIso = getTodayIso();
    if (dateIso > todayIso) {
      const hadPlan = Boolean(wearLogs[dateIso]);
      if (hadPlan) {
        setWearLogs((prev) => {
          const next = { ...prev };
          delete next[dateIso];
          return next;
        });
        showMessage('Plan quitado');
      } else {
        setWearLogs((prev) => ({ ...prev, [dateIso]: outfitId }));
        if (profile && !profile.isGuest && supabase) {
          await supabase.from('wear_logs').upsert(
            { user_id: profile.id, outfit_id: outfitId, worn_on: dateIso },
            { onConflict: 'user_id,worn_on' }
          );
        }
        showMessage('Look planeado en tu calendario ✓');
      }
      return;
    }

    const wasLogged = loggedDays.includes(dateIso);
    if (wasLogged) {
      setLoggedDays((prev) => prev.filter((d) => d !== dateIso));
      showMessage('Registro desmarcado');
    } else {
      setLoggedDays((prev) => (prev.includes(dateIso) ? prev : [...prev, dateIso]));
      setWearLogs((prev) => ({ ...prev, [dateIso]: outfitId }));
      if (profile && !profile.isGuest && supabase) {
        await supabase.from('wear_logs').upsert(
          { user_id: profile.id, outfit_id: outfitId, worn_on: dateIso },
          { onConflict: 'user_id,worn_on' }
        );
      }
      showMessage('¡Look registrado! Tu Share Card está lista ✨');
      void trackEvent('ootd_logged', { date: dateIso, outfit_id: outfitId, source: 'calendar' }, profile?.id);
    }
  }, [wearLogs, loggedDays, profile, showMessage]);

  const addGarmentsFromPhoto = useCallback(async (
    photoUri: string,
    candidates: PhotoCandidate[],
    options?: { equipImmediately?: boolean }
  ) => {
    const picked = candidates.filter((c) => c.selected !== false);
    if (!picked.length) return 0;

    const equipAdded = (addedList: Garment[]) => {
      if (!options?.equipImmediately) return;
      setEquipped((prev) => {
        const next = { ...prev };
        addedList.forEach((g) => {
          if (g.slot === 'dress') {
            next.torso = null;
            next.legs = null;
          } else if (g.slot === 'torso' || g.slot === 'legs') {
            next.dress = null;
          }
          next[g.slot] = g.id;
        });
        return next;
      });
    };

    if (profile && !profile.isGuest && supabase) {
      // Upload ONLY individual transparent cutouts — NEVER the original full-body photo
      const storagePaths = await Promise.all(
        picked.map((c, idx) => uploadCutoutForUser(profile.id, c.cutout_data_url, idx))
      );

      const rows = picked.map((c, idx) => ({
        user_id: profile.id,
        name: c.name,
        category: c.category,
        slot: c.slot,
        color: c.color,
        color_hex: c.color_hex,
        svg_key: c.svg_key,
        storage_path: storagePaths[idx],
        source: 'photo',
        warmth_level: c.warmth_level ?? 2,
        style_tags: c.style_tags ?? [mood],
        wear_count: 1,
        is_favorite: false,
        laundry_status: 'clean',
        season: 'all',
      }));

      const { data: inserted } = await supabase.from('garments').insert(rows).select('*');
      if (inserted && inserted.length > 0) {
        const added: Garment[] = await Promise.all(
          inserted.map(async (r: Record<string, any>, idx: number) => {
            let signedUrl: string | null = null;
            if (r.storage_path) {
              const { data: sData } = await supabase!.storage
                .from('wardrobe')
                .createSignedUrl(r.storage_path, 3600);
              signedUrl = sData?.signedUrl ?? null;
            }
            return {
              id: r.id,
              name: r.name,
              category: r.category,
              slot: r.slot,
              color: r.color,
              colorHex: r.color_hex,
              svgKey: r.svg_key,
              source: 'photo',
              warmthLevel: r.warmth_level,
              styleTags: r.style_tags ?? [],
              wearCount: r.wear_count ?? 1,
              isFavorite: Boolean(r.is_favorite),
              laundryStatus: (r.laundry_status === 'laundry' ? 'laundry' : 'clean') as LaundryStatus,
              season: (['all', 'warm', 'mild', 'cold'].includes(r.season) ? r.season : 'all') as GarmentSeason,
              storagePath: r.storage_path,
              // Instant display using local cutout data URL if signed URL failed
              imageUrl: signedUrl ?? picked[idx]?.cutout_data_url ?? null,
            } as Garment;
          })
        );
        setGarments((prev) => [...added, ...prev]);
        equipAdded(added);
        void trackEvent('garment_uploaded', { count: added.length, storage: 'supabase_cutouts' }, profile.id);
        showMessage(`+${added.length} prendas guardadas en tu clóset privado ✨`);
        return added.length;
      }
    }

    const addedLocal: Garment[] = picked.map((c, idx) => ({
      id: `ph-${Date.now()}-${idx}`,
      name: c.name,
      category: c.category,
      slot: c.slot,
      color: c.color,
      colorHex: c.color_hex,
      svgKey: c.svg_key,
      source: 'photo',
      warmthLevel: c.warmth_level ?? 2,
      styleTags: c.style_tags ?? [mood],
      wearCount: 1,
      isFavorite: false,
      laundryStatus: 'clean',
      season: 'all',
      imageUrl: c.cutout_data_url ?? photoUri,
    }));
    setGarments((prev) => [...addedLocal, ...prev]);
    equipAdded(addedLocal);
    void trackEvent('garment_uploaded', { count: addedLocal.length, storage: 'local' }, profile?.id);

    if (options?.equipImmediately) {
      showMessage(`+${addedLocal.length} prenda${addedLocal.length > 1 ? 's' : ''} colgada${addedLocal.length > 1 ? 's' : ''} en tu Clóset ✨`);
      return addedLocal.length;
    }

    showMessage(`+${addedLocal.length} prendas añadidas al armario`);
    return addedLocal.length;
  }, [profile, mood, showMessage]);

  const updateGarment = useCallback(async (id: string, patch: Partial<Garment>) => {
    const derivedSlot =
      patch.category && !patch.slot ? CATEGORY_TO_SLOT[patch.category] : patch.slot;
    const normalizedPatch: Partial<Garment> = {
      ...patch,
      ...(derivedSlot ? { slot: derivedSlot } : {}),
    };

    setGarments((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...normalizedPatch } : g))
    );

    if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
      const dbPatch: Record<string, unknown> = {};
      if (normalizedPatch.name !== undefined) dbPatch.name = normalizedPatch.name;
      if (normalizedPatch.category !== undefined) dbPatch.category = normalizedPatch.category;
      if (normalizedPatch.slot !== undefined) dbPatch.slot = normalizedPatch.slot;
      if (normalizedPatch.color !== undefined) dbPatch.color = normalizedPatch.color;
      if (normalizedPatch.colorHex !== undefined) dbPatch.color_hex = normalizedPatch.colorHex;
      if (normalizedPatch.warmthLevel !== undefined) dbPatch.warmth_level = normalizedPatch.warmthLevel;
      if (normalizedPatch.isFavorite !== undefined) dbPatch.is_favorite = normalizedPatch.isFavorite;
      if (normalizedPatch.laundryStatus !== undefined) dbPatch.laundry_status = normalizedPatch.laundryStatus;
      if (normalizedPatch.season !== undefined) dbPatch.season = normalizedPatch.season;
      if (normalizedPatch.brand !== undefined) dbPatch.brand = normalizedPatch.brand || null;
      if (normalizedPatch.notes !== undefined) dbPatch.notes = normalizedPatch.notes || null;
      if (normalizedPatch.wearCount !== undefined) dbPatch.wear_count = normalizedPatch.wearCount;
      if (Object.keys(dbPatch).length > 0) {
        await supabase.from('garments').update(dbPatch).eq('id', id);
      }
    }
    showMessage('Cambios guardados ✓');
  }, [profile, showMessage]);

  const logGarmentWear = useCallback(async (id: string) => {
    const current = garments.find((g) => g.id === id);
    if (!current) return;
    const nextCount = (current.wearCount ?? 0) + 1;
    setGarments((prev) =>
      prev.map((g) => (g.id === id ? { ...g, wearCount: nextCount } : g))
    );
    if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
      await supabase.from('garments').update({ wear_count: nextCount }).eq('id', id);
    }
    showMessage('Uso registrado ✓');
  }, [garments, profile, showMessage]);

  const deleteGarment = useCallback(async (id: string) => {
    const target = garments.find((g) => g.id === id);
    setGarments((prev) => prev.filter((g) => g.id !== id));
    setEquipped((prev) => {
      const next = { ...prev };
      (Object.keys(next) as Array<keyof EquippedMap>).forEach((slot) => {
        if (next[slot] === id) next[slot] = null;
      });
      return next;
    });
    if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
      if (target?.storagePath) {
        await supabase.storage.from('wardrobe').remove([target.storagePath]);
      }
      await supabase.from('garments').delete().eq('id', id);
    }
    showMessage('Prenda eliminada');
  }, [garments, profile, showMessage]);

  const toggleFavoriteGarment = useCallback((id: string) => {
    let targetName = '';
    let nextFav = false;
    setGarments((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        targetName = g.name;
        nextFav = !g.isFavorite;
        return { ...g, isFavorite: nextFav };
      })
    );
    if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
      void supabase.from('garments').update({ is_favorite: nextFav }).eq('id', id);
    }
    if (targetName) {
      showMessage(nextFav ? `${targetName} en favoritos ♥` : 'Quitado de favoritos');
    }
  }, [profile, showMessage]);

  const updateCity = useCallback(async (city: CityPreset) => {
    if (profile) {
      setProfile({ ...profile, city });
      if (!profile.isGuest && supabase) {
        await supabase
          .from('profiles')
          .update({ city_name: city.name, city_lat: city.lat, city_lon: city.lon })
          .eq('id', profile.id);
      }
    }
    const w = await fetchWeather(city);
    setWeather(w);
    showMessage(`Clima actualizado: ${city.name} (${w.current.temp_c}°C)`);
  }, [profile, showMessage]);

  const toggleReminder = useCallback(async () => {
    if (!profile) return;
    const nextVal = !profile.reminderEnabled;
    setProfile({ ...profile, reminderEnabled: nextVal });
    if (!profile.isGuest && supabase) {
      await supabase.from('profiles').update({ reminder_enabled: nextVal }).eq('id', profile.id);
    }
    showMessage(nextVal ? 'Recordatorio diario activado' : 'Recordatorio pausado');
  }, [profile, showMessage]);

  const updateProfileIdentity = useCallback(
    async (patch: {
      firstName?: string;
      lastName?: string;
      archetype?: string;
      occupation?: string;
      dressCode?: string;
      contextTags?: string[];
      country?: string;
      city?: CityPreset;
      isPublicProfile?: boolean;
      reminderTime?: string;
      reminderEnabled?: boolean;
    }) => {
      if (!profile) return;
      const nextFirst =
        patch.firstName !== undefined ? patch.firstName.trim() : profile.firstName;
      const nextLast =
        patch.lastName !== undefined ? patch.lastName.trim() : profile.lastName;
      const nextDisplay =
        patch.firstName !== undefined || patch.lastName !== undefined
          ? [nextFirst, nextLast].filter(Boolean).join(' ') ||
            nextFirst ||
            profile.displayName
          : profile.displayName;

      const updated: Profile = {
        ...profile,
        firstName: nextFirst || profile.firstName,
        lastName: patch.lastName !== undefined ? (nextLast || undefined) : profile.lastName,
        displayName: nextDisplay,
        archetype: patch.archetype ?? profile.archetype,
        occupation: patch.occupation ?? profile.occupation,
        dressCode: patch.dressCode ?? profile.dressCode,
        contextTags: patch.contextTags ?? profile.contextTags,
        country: patch.country ?? profile.country,
        city: patch.city ?? profile.city,
        isPublicProfile:
          patch.isPublicProfile !== undefined
            ? patch.isPublicProfile
            : (profile.isPublicProfile ?? true),
        reminderTime: patch.reminderTime ?? profile.reminderTime ?? '07:30',
        reminderEnabled:
          patch.reminderEnabled !== undefined
            ? patch.reminderEnabled
            : profile.reminderEnabled,
      };
      setProfile(updated);
      if (patch.archetype && patch.archetype !== profile.archetype) {
        setMood(patch.archetype);
      }

      if (!profile.isGuest && supabase) {
        const dbPatch: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };
        if (patch.firstName !== undefined) dbPatch.first_name = nextFirst || null;
        if (patch.lastName !== undefined) dbPatch.last_name = nextLast || null;
        if (patch.firstName !== undefined || patch.lastName !== undefined) {
          dbPatch.display_name = nextDisplay;
        }
        if (patch.archetype !== undefined) dbPatch.archetype = patch.archetype;
        if (patch.occupation !== undefined) dbPatch.occupation = patch.occupation;
        if (patch.dressCode !== undefined) dbPatch.dress_code = patch.dressCode;
        if (patch.contextTags !== undefined) dbPatch.context_tags = patch.contextTags;
        if (patch.country !== undefined) dbPatch.country = patch.country;
        if (patch.city !== undefined) {
          dbPatch.city_name = patch.city.name;
          dbPatch.city_lat = patch.city.lat;
          dbPatch.city_lon = patch.city.lon;
        }
        if (patch.isPublicProfile !== undefined) {
          dbPatch.is_public_profile = patch.isPublicProfile;
        }
        if (patch.reminderTime !== undefined) {
          dbPatch.reminder_time = patch.reminderTime;
        }
        if (patch.reminderEnabled !== undefined) {
          dbPatch.reminder_enabled = patch.reminderEnabled;
        }
        await supabase.from('profiles').update(dbPatch).eq('id', profile.id);
      }

      if (patch.city) {
        const w = await fetchWeather(patch.city);
        setWeather(w);
        showMessage(`Ciudad actualizada: ${patch.city.name} (${w.current.temp_c}°C)`);
      } else if (patch.reminderTime !== undefined) {
        showMessage(`Recordatorio guardado a las ${patch.reminderTime}`);
      } else if (patch.archetype !== undefined || patch.occupation !== undefined) {
        showMessage('Estilo y rutina actualizados');
      } else if (patch.isPublicProfile !== undefined) {
        showMessage(
          patch.isPublicProfile
            ? 'Perfil público activado'
            : 'Perfil ahora privado'
        );
      } else {
        showMessage('Cambios guardados');
      }
    },
    [profile, showMessage]
  );

  const updateAccountEmail = useCallback(
    async (newEmail: string): Promise<{ error?: string }> => {
      if (!profile || profile.isGuest || !supabase) {
        return { error: 'Inicia sesión para editar tu correo.' };
      }
      const trimmed = newEmail.trim().toLowerCase();
      if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return { error: 'Ingresa un correo electrónico válido.' };
      }
      if (trimmed === (profile.email || '').trim().toLowerCase()) {
        return {};
      }
      const { error } = await supabase.auth.updateUser({ email: trimmed });
      if (error) {
        return {
          error:
            error.message ||
            'No pudimos actualizar el correo. Intenta con otro.',
        };
      }
      showMessage('Revisa tu correo para confirmar el cambio');
      return {};
    },
    [profile, showMessage]
  );

  const updateProfileAvatar = useCallback(
    async (uri: string, base64?: string | null) => {
      if (!profile) return;
      const previewUrl = base64 ? `data:image/jpeg;base64,${base64}` : uri;
      setProfile((prev) => (prev ? { ...prev, avatarUrl: previewUrl } : prev));

      if (!profile.isGuest && supabase) {
        const uploaded = await uploadAvatarForUser(profile.id, previewUrl);
        if (uploaded) {
          await supabase
            .from('profiles')
            .update({
              avatar_path: uploaded.path,
              updated_at: new Date().toISOString(),
            })
            .eq('id', profile.id);
          setProfile((prev) =>
            prev
              ? {
                  ...prev,
                  avatarPath: uploaded.path,
                  avatarUrl: uploaded.signedUrl ?? previewUrl,
                }
              : prev
          );
        }
      }
      showMessage('Foto de perfil actualizada');
    },
    [profile, showMessage]
  );

  const value = useMemo<AppContextValue>(() => ({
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
    signIn,
    signInWithGoogle,
    signUp,
    signOut,
    continueAsGuest,
    completeOnboarding,
    applyMood,
    stepLane,
    equipGarment,
    toggleAccessory,
    toggleLock,
    shuffleRecommendation,
    saveTodayOutfit,
    toggleFavoriteOutfit,
    tryOutfitOnAvatar,
    assignOutfitToDay,
    toggleDayLogged,
    addGarmentsFromPhoto,
    updateGarment,
    logGarmentWear,
    deleteGarment,
    toggleFavoriteGarment,
    updateCity,
    toggleReminder,
    refreshWeather,
    updateProfileIdentity,
    updateProfileAvatar,
    updateAccountEmail,
  }), [
    ready, profile, garments, outfits, wearLogs, loggedDays, equipped, lockedSlots, mood, weather, statusMessage,
    clearStatusMessage, showMessage, signIn, signInWithGoogle, signUp, signOut, continueAsGuest, completeOnboarding,
    applyMood, stepLane, equipGarment, toggleAccessory, toggleLock, shuffleRecommendation,
    saveTodayOutfit, toggleFavoriteOutfit, tryOutfitOnAvatar, assignOutfitToDay, toggleDayLogged,
    addGarmentsFromPhoto, updateGarment, logGarmentWear, deleteGarment, toggleFavoriteGarment, updateCity, toggleReminder, refreshWeather,
    updateProfileIdentity, updateProfileAvatar, updateAccountEmail,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
