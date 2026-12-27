import AsyncStorage from '@react-native-async-storage/async-storage';
import { toIsoDate } from '../lib/formatters';
import { IS_WEB } from '../lib/platform';
import { CITY_PRESETS, EMPTY_EQUIPPED } from '../lib/starterCloset';
import type {
  EquippedMap,
  Garment,
  GarmentCategory,
  GarmentSlot,
  Outfit,
  Profile,
} from '../types/models';

export const LOCAL_STATE_KEY = 'me_fly_local_state_v1';
export const CURRENT_STARTER_VERSION = 3;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const CATEGORY_TO_SLOT: Record<GarmentCategory, GarmentSlot> = {
  Tops: 'torso',
  Abrigos: 'outer',
  Inferiores: 'legs',
  Vestidos: 'dress',
  Calzado: 'shoes',
  Accesorios: 'bag',
};

export interface LocalSnapshot {
  starterVersion?: number;
  profile: Profile | null;
  garments: Garment[];
  outfits: Outfit[];
  wearLogs: Record<string, string>; // yyyy-mm-dd -> outfitId
  loggedDays?: string[]; // yyyy-mm-dd[] marked as worn
}

export function isDbUuid(id: string): boolean {
  return UUID_RE.test(id);
}

export async function readLocalSnapshot(): Promise<LocalSnapshot | null> {
  try {
    const raw = IS_WEB
      ? typeof window !== 'undefined'
        ? window.localStorage.getItem(LOCAL_STATE_KEY)
        : null
      : await AsyncStorage.getItem(LOCAL_STATE_KEY);
    return raw ? (JSON.parse(raw) as LocalSnapshot) : null;
  } catch {
    return null;
  }
}

export async function writeLocalSnapshot(snapshot: LocalSnapshot): Promise<void> {
  try {
    const raw = JSON.stringify(snapshot);
    if (IS_WEB) {
      if (typeof window !== 'undefined') window.localStorage.setItem(LOCAL_STATE_KEY, raw);
    } else {
      await AsyncStorage.setItem(LOCAL_STATE_KEY, raw);
    }
  } catch {
    // Ignore storage quota errors in local mode
  }
}

export function equipFromGarments(list: Garment[]): EquippedMap {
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

export function equippedFromKeys(
  garments: Garment[],
  keys: Record<keyof EquippedMap, string | null>
): EquippedMap {
  const map: EquippedMap = { ...EMPTY_EQUIPPED };
  (Object.keys(keys) as Array<keyof EquippedMap>).forEach((slot) => {
    const k = keys[slot];
    if (!k) {
      map[slot] = null;
      return;
    }
    const found = garments.find(
      (g) => g.svgKey === k && (g.slot === slot || (slot === 'torso' && g.slot === 'torso'))
    );
    map[slot] = found ? found.id : null;
  });
  return map;
}

export function buildStarterWearLogs(outfitIds: string[]): Record<string, string> {
  const logs: Record<string, string> = {};
  const today = new Date();
  for (let offset = -1; offset <= 3; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const iso = toIsoDate(d);
    if (outfitIds.length > 0) {
      logs[iso] = outfitIds[(offset + 5) % outfitIds.length];
    }
  }
  return logs;
}

export function createDefaultGuestProfile(
  onboardingCompleted: boolean,
  displayName = 'Invitada'
): Profile {
  return {
    id: 'local-guest',
    displayName,
    firstName: displayName,
    archetype: 'Casual Chic',
    city: CITY_PRESETS[0],
    onboardingCompleted,
    reminderEnabled: true,
    isGuest: true,
  };
}
