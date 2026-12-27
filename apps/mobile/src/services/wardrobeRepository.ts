import { fetchWeather } from '../lib/api';
import {
  MOOD_EQUIPPED_KEYS,
  STARTER_GARMENTS,
  STARTER_OUTFITS,
} from '../lib/starterCloset';
import { supabase } from '../lib/supabase';
import type {
  EquippedMap,
  Garment,
  GarmentSeason,
  LaundryStatus,
  Outfit,
  Profile,
  WeatherData,
} from '../types/models';
import {
  CURRENT_STARTER_VERSION,
  equipFromGarments,
  equippedFromKeys,
  readLocalSnapshot,
  writeLocalSnapshot,
} from './localStorageService';
import {
  createWardrobeSignedUrl,
  uploadAvatarForUser,
  uploadCutoutForUser,
} from './wardrobeStorageService';

export interface HydratedUserWardrobe {
  profile: Profile;
  garments: Garment[];
  outfits: Outfit[];
  equipped: EquippedMap;
  wearLogs: Record<string, string>;
  weather: WeatherData;
}

export function mapGarmentRow(
  r: Record<string, any>,
  imageUrl?: string | null
): Garment {
  const season = ['all', 'warm', 'mild', 'cold'].includes(r.season)
    ? (r.season as GarmentSeason)
    : 'all';
  const laundryStatus: LaundryStatus =
    r.laundry_status === 'laundry' ? 'laundry' : 'clean';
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
    laundryStatus,
    season,
    brand: r.brand ?? undefined,
    notes: r.notes ?? undefined,
    storagePath: r.storage_path ?? null,
    sourcePhotoId: r.source_photo_id ?? null,
    imageUrl: imageUrl ?? null,
  };
}

export async function loadUserWardrobeFromSupabase(
  userId: string,
  email?: string | null,
  metadata?: Record<string, any> | null
): Promise<HydratedUserWardrobe | null> {
  if (!supabase) return null;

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

  const localSaved = await readLocalSnapshot();
  let avatarPath: string | null = profRow?.avatar_path ?? null;
  let avatarUrl: string | null = null;
  if (avatarPath) {
    avatarUrl = await createWardrobeSignedUrl(avatarPath, 3600);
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

  const { data: gRows } = await supabase
    .from('garments')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  const mappedGarments: Garment[] = await Promise.all(
    (gRows ?? []).map(async (r: Record<string, any>) => {
      const signedUrl = await createWardrobeSignedUrl(r.storage_path, 3600);
      return mapGarmentRow(r, signedUrl);
    })
  );

  // Auto-migrate guest garments extracted from photos into the user's private wardrobe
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
            const signedUrl = await createWardrobeSignedUrl(r.storage_path, 3600);
            return mapGarmentRow(r, signedUrl ?? pendingMigration[idx]?.imageUrl ?? null);
          })
        );
        mappedGarments.unshift(...migratedGarments);
      }
    }
    if (localSaved) {
      await writeLocalSnapshot({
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

  let garments: Garment[];
  let equipped: EquippedMap;
  let outfits: Outfit[];

  if (mappedGarments.length > 0) {
    garments = mappedGarments;
    equipped = equipFromGarments(mappedGarments);
    if (oRows && oRows.length > 0) {
      outfits = oRows.map((r: Record<string, any>) => ({
        id: r.id,
        title: r.title,
        styleLabel: r.style_label,
        kind: r.kind,
        isFavorite: Boolean(r.is_favorite),
        weatherTempC: r.weather_temp_c,
        weatherCondition: r.weather_condition,
        createdAt: r.created_at,
        itemIds: (r.outfit_garments ?? []).map(
          (og: { garment_id: string }) => og.garment_id
        ),
      }));
    } else {
      const eqIds = Object.values(equipped).filter((v): v is string => Boolean(v));
      const synthIds =
        eqIds.length > 0 ? eqIds : mappedGarments.slice(0, 4).map((g) => g.id);
      outfits = [
        {
          id: `auto-look-${userId.slice(0, 8)}`,
          title: 'Tu look actual',
          styleLabel: loadedProfile.archetype || 'Casual Chic',
          kind: 'ootd',
          isFavorite: true,
          itemIds: synthIds,
        },
      ];
    }
  } else {
    garments = STARTER_GARMENTS;
    equipped = equippedFromKeys(
      STARTER_GARMENTS,
      MOOD_EQUIPPED_KEYS[loadedProfile.archetype] ?? MOOD_EQUIPPED_KEYS['Casual Chic']
    );
    outfits = STARTER_OUTFITS;
  }

  const { data: wRows } = await supabase
    .from('wear_logs')
    .select('worn_on, outfit_id')
    .eq('user_id', userId);

  const wearLogs: Record<string, string> = {};
  (wRows ?? []).forEach((w: Record<string, any>) => {
    wearLogs[w.worn_on] = w.outfit_id;
  });

  const weather = await fetchWeather(loadedProfile.city);

  return { profile: loadedProfile, garments, outfits, equipped, wearLogs, weather };
}
