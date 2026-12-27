import { CityPreset, EquippedMap, Garment, Outfit, WeatherData } from '../types/models';

export const CITY_PRESETS: CityPreset[] = [
  { name: 'Quito', lat: -0.1807, lon: -78.4678 },
  { name: 'Guayaquil', lat: -2.1894, lon: -79.8891 },
  { name: 'Bogotá', lat: 4.711, lon: -74.0721 },
  { name: 'Medellín', lat: 6.2442, lon: -75.5812 },
  { name: 'CDMX', lat: 19.4326, lon: -99.1332 },
  { name: 'Lima', lat: -12.0464, lon: -77.0428 },
  { name: 'Buenos Aires', lat: -34.6037, lon: -58.3816 },
  { name: 'Santiago', lat: -33.4489, lon: -70.6693 },
  { name: 'Madrid', lat: 40.4168, lon: -3.7038 },
  { name: 'Miami', lat: 25.7617, lon: -80.1918 },
];

export const COUNTRY_OPTIONS = [
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨', defaultCity: 'Quito' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴', defaultCity: 'Bogotá' },
  { code: 'MX', name: 'México', flag: '🇲🇽', defaultCity: 'CDMX' },
  { code: 'PE', name: 'Perú', flag: '🇵🇪', defaultCity: 'Lima' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', defaultCity: 'Buenos Aires' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', defaultCity: 'Santiago' },
  { code: 'ES', name: 'España', flag: '🇪🇸', defaultCity: 'Madrid' },
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸', defaultCity: 'Miami' },
  { code: 'OTHER', name: 'Otro', flag: '🌎', defaultCity: 'Bogotá' },
] as const;

export const OCCUPATION_OPTIONS = [
  'Oficina / Profesional',
  'Universidad / Estudiante',
  'Freelance / Remoto',
  'Emprendedora / Creativa',
  'Salud / Servicio',
  'En casa / Familia',
  'Otro',
] as const;

export const DRESS_CODE_OPTIONS = [
  { key: 'Casual', subtitle: 'Jeans, básicos y tenis' },
  { key: 'Smart Casual', subtitle: 'Pulido pero cómodo' },
  { key: 'Oficina', subtitle: 'Sastrería suave' },
  { key: 'Formal', subtitle: 'Traje o vestido clásico' },
] as const;

export const CONTEXT_TAG_OPTIONS = [
  'Camino mucho',
  'Paso frío en interiores',
  'Reuniones / videollamadas',
  'Horas al aire libre',
  'Comodidad ante todo',
  'Eventos y salidas',
] as const;

export const REFERRAL_OPTIONS = [
  'Instagram / TikTok',
  'Amiga o familiar',
  'Buscador / Google',
  'IA (ChatGPT, Gemini, Claude)',
  'App Store / Link',
  'Otro',
] as const;

export const ARCHETYPE_OPTIONS = [
  { name: 'Casual Chic', subtitle: 'Blazer camel, wide-leg y tenis' },
  { name: 'Oficina', subtitle: 'Sastrería suave y mocasines' },
  { name: 'Minimalista', subtitle: 'Punto a rayas y denim claro' },
  { name: 'Noche', subtitle: 'Vestido negro y aire editorial' },
];

export const MOOD_OPTIONS = ['Casual Chic', 'Oficina', 'Minimalista', 'Noche'] as const;

// Solo 3 básicos de ejemplo para mostrar cómo funciona e invitar a subir su propia ropa
export const STARTER_GARMENTS: Garment[] = [
  { id: 'st-knit-stripe', name: 'Suéter Rayado', category: 'Tops', slot: 'torso', color: 'Crema y Negro', colorHex: '#EDE6D8', svgKey: 'knit_stripe', source: 'starter', warmthLevel: 2, styleTags: ['Casual Chic', 'Minimalista', 'Oficina'], wearCount: 1, isFavorite: true, laundryStatus: 'clean', season: 'all' },
  { id: 'st-pants-beige', name: 'Pantalón Beige', category: 'Inferiores', slot: 'legs', color: 'Beige', colorHex: '#D9C5A7', svgKey: 'pants_beige', source: 'starter', warmthLevel: 2, styleTags: ['Casual Chic', 'Oficina'], wearCount: 1, isFavorite: true, laundryStatus: 'clean', season: 'all' },
  { id: 'st-sneakers-white', name: 'Tenis Blancos', category: 'Calzado', slot: 'shoes', color: 'Blanco', colorHex: '#FFFFFF', svgKey: 'sneakers_white', source: 'starter', warmthLevel: 2, styleTags: ['Casual Chic', 'Minimalista'], wearCount: 1, laundryStatus: 'clean', season: 'all' },
];

export const STARTER_OUTFITS: Outfit[] = [
  { id: 'st-o1', title: 'Básico de ejemplo', styleLabel: 'Casual Chic', kind: 'ootd', isFavorite: true, itemIds: ['st-knit-stripe', 'st-pants-beige', 'st-sneakers-white'] },
];

export const EMPTY_EQUIPPED: EquippedMap = {
  torso: null,
  legs: null,
  dress: null,
  outer: null,
  shoes: null,
  bag: null,
  glasses: null,
};

export const MOOD_EQUIPPED_KEYS: Record<string, Record<keyof EquippedMap, string | null>> = {
  'Casual Chic': { torso: 'knit_stripe', legs: 'pants_beige', dress: null, outer: null, shoes: 'sneakers_white', bag: null, glasses: null },
  Oficina:       { torso: 'knit_stripe', legs: 'pants_beige', dress: null, outer: null, shoes: 'sneakers_white', bag: null, glasses: null },
  Minimalista:   { torso: 'knit_stripe', legs: 'pants_beige', dress: null, outer: null, shoes: 'sneakers_white', bag: null, glasses: null },
  Noche:         { torso: 'knit_stripe', legs: 'pants_beige', dress: null, outer: null, shoes: 'sneakers_white', bag: null, glasses: null },
  Lluvia:        { torso: 'knit_stripe', legs: 'pants_beige', dress: null, outer: null, shoes: 'sneakers_white', bag: null, glasses: null },
};

export function buildDefaultWeather(city: string): WeatherData {
  const today = new Date();
  const daily = [0, 1, 2, 3, 4].map((offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const iso = d.toISOString().slice(0, 10);
    const sample = [
      { hi: 22, lo: 13, icon: '☀', cond: 'Soleado', rain: false },
      { hi: 20, lo: 12, icon: '⛅', cond: 'Parcial', rain: false },
      { hi: 18, lo: 12, icon: '🌧', cond: 'Lluvia ligera', rain: true },
      { hi: 21, lo: 13, icon: '☀', cond: 'Despejado', rain: false },
      { hi: 23, lo: 14, icon: '🌤', cond: 'Soleado', rain: false },
    ][offset];
    return {
      date: iso,
      temp_max: sample.hi,
      temp_min: sample.lo,
      weather_code: 1,
      icon: sample.icon,
      condition: sample.cond,
      rain_risk: sample.rain,
    };
  });

  return {
    city,
    source: 'local',
    current: {
      temp_c: 22,
      feels_like_c: 21,
      wind_kmh: 11,
      weather_code: 1,
      icon: '☀',
      condition: 'Soleado',
    },
    flags: { needs_outerwear: true, rain_risk: false, warm_day: false },
    whisper: 'Tarde fresca · ideal con capa ligera',
    daily,
  };
}
