export type GarmentCategory =
  | 'Tops'
  | 'Abrigos'
  | 'Inferiores'
  | 'Vestidos'
  | 'Calzado'
  | 'Accesorios';

export type GarmentSlot = 'torso' | 'legs' | 'dress' | 'outer' | 'shoes' | 'bag' | 'glasses';

export type SwipeLane = 'outer' | 'torso' | 'legs' | 'shoes' | 'bag';

export type OutfitKind = 'idea' | 'ootd' | 'suggestion';

export type LaundryStatus = 'clean' | 'laundry';

export type GarmentSeason = 'all' | 'warm' | 'mild' | 'cold';

export interface Garment {
  id: string;
  name: string;
  category: GarmentCategory;
  slot: GarmentSlot;
  color: string;
  colorHex: string;
  svgKey: string;
  source: 'starter' | 'photo';
  warmthLevel: number;
  styleTags: string[];
  wearCount: number;
  isFavorite?: boolean;
  laundryStatus?: LaundryStatus;
  season?: GarmentSeason;
  brand?: string;
  notes?: string;
  imageUrl?: string | null;
  storagePath?: string | null;
  sourcePhotoId?: string | null;
}

export interface Outfit {
  id: string;
  title: string;
  styleLabel: string;
  kind: OutfitKind;
  isFavorite: boolean;
  itemIds: string[];
  weatherTempC?: number | null;
  weatherCondition?: string | null;
  createdAt?: string;
}

export type EquippedMap = Record<GarmentSlot, string | null>;

export interface CityPreset {
  name: string;
  lat: number;
  lon: number;
}

export interface WeatherDay {
  date: string;
  temp_max: number;
  temp_min: number;
  weather_code: number | null;
  icon: string;
  condition: string;
  rain_risk: boolean;
}

export interface WeatherData {
  city: string;
  source: string;
  current: {
    temp_c: number;
    feels_like_c: number;
    wind_kmh: number;
    weather_code: number | null;
    icon: string;
    condition: string;
  };
  flags: {
    needs_outerwear: boolean;
    rain_risk: boolean;
    warm_day: boolean;
  };
  whisper: string;
  daily: WeatherDay[];
}

export interface PhotoCandidate {
  name: string;
  category: GarmentCategory;
  slot: GarmentSlot;
  color: string;
  color_hex: string;
  svg_key: string;
  confidence: number;
  warmth_level: number;
  style_tags: string[];
  cutout_data_url?: string | null;
  selected?: boolean;
}

export interface TryOnResult {
  image_data_url: string;
  provider: string;
  ai_vton: boolean;
  cached: boolean;
  note: string;
}

export interface OnboardingAnswers {
  archetype: string;
  country?: string;
  city?: CityPreset;
  occupation?: string;
  dressCode?: string;
  contextTags?: string[];
  referralSource?: string;
}

export interface Profile {
  id: string;
  anonId?: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  email?: string | null;
  archetype: string;
  city: CityPreset;
  country?: string;
  occupation?: string;
  dressCode?: string;
  contextTags?: string[];
  referralSource?: string;
  onboardingCompleted: boolean;
  reminderEnabled: boolean;
  reminderTime?: string;
  isGuest: boolean;
  avatarUrl?: string | null;
  avatarPath?: string | null;
  isPublicProfile?: boolean;
  publicSlug?: string;
}

export interface PublicProfileItem {
  id: string;
  name: string;
  slot: GarmentSlot;
  svg_key: string;
  color: string;
  color_hex: string;
  image_url?: string | null;
}

export interface PublicProfileOutfit {
  id: string;
  title: string;
  style_label: string;
  items: PublicProfileItem[];
}

export interface PublicProfileData {
  found: boolean;
  is_public: boolean;
  display_name: string;
  first_name?: string;
  public_slug: string;
  archetype?: string;
  occupation?: string | null;
  city_name?: string;
  country?: string;
  avatar_url?: string | null;
  stats?: {
    garments: number;
    outfits: number;
    ootd_days: number;
  };
  outfits?: PublicProfileOutfit[];
}
