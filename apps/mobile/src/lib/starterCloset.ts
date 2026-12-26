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

// 10 prendas semilla con fotografía editorial de estudio (cero SVGs hechos a mano)
export const STARTER_GARMENTS: Garment[] = [
  { id: 'st-top-white', name: 'Tank Acanalado', category: 'Tops', slot: 'torso', color: 'Blanco', colorHex: '#FFFFFF', svgKey: 'top_white', source: 'starter', warmthLevel: 1, styleTags: ['Casual Chic', 'Minimalista', 'Oficina'], wearCount: 4, isFavorite: true },
  { id: 'st-knit-stripe', name: 'Suéter Rayas', category: 'Tops', slot: 'torso', color: 'Crema', colorHex: '#F3EDE2', svgKey: 'knit_stripe', source: 'starter', warmthLevel: 3, styleTags: ['Minimalista', 'Casual Chic'], wearCount: 3 },
  { id: 'st-blazer-camel', name: 'Blazer Camel', category: 'Abrigos', slot: 'outer', color: 'Camel', colorHex: '#C39D77', svgKey: 'blazer_camel', source: 'starter', warmthLevel: 3, styleTags: ['Casual Chic', 'Oficina'], wearCount: 5, isFavorite: true },
  { id: 'st-pants-beige', name: 'Wide-Leg Lino', category: 'Inferiores', slot: 'legs', color: 'Beige', colorHex: '#D9C5A7', svgKey: 'pants_beige', source: 'starter', warmthLevel: 2, styleTags: ['Casual Chic', 'Oficina'], wearCount: 6, isFavorite: true },
  { id: 'st-jeans-light', name: 'Jeans Rectos', category: 'Inferiores', slot: 'legs', color: 'Celeste', colorHex: '#A8C0D6', svgKey: 'jeans_light', source: 'starter', warmthLevel: 2, styleTags: ['Minimalista', 'Casual Chic'], wearCount: 7 },
  { id: 'st-skirt-pleated', name: 'Falda Plisada', category: 'Inferiores', slot: 'legs', color: 'Topo', colorHex: '#C7B2A3', svgKey: 'skirt_pleated', source: 'starter', warmthLevel: 2, styleTags: ['Oficina', 'Noche'], wearCount: 2 },
  { id: 'st-dress-black', name: 'Vestido Lazo', category: 'Vestidos', slot: 'dress', color: 'Negro', colorHex: '#1E1E22', svgKey: 'dress_black', source: 'starter', warmthLevel: 2, styleTags: ['Noche', 'Minimalista'], wearCount: 2, isFavorite: true },
  { id: 'st-sneakers-white', name: 'Tenis Piel', category: 'Calzado', slot: 'shoes', color: 'Blanco', colorHex: '#FFFFFF', svgKey: 'sneakers_white', source: 'starter', warmthLevel: 2, styleTags: ['Casual Chic', 'Minimalista'], wearCount: 9 },
  { id: 'st-loafers-cream', name: 'Mocasín Crema', category: 'Calzado', slot: 'shoes', color: 'Crema', colorHex: '#E7D6C3', svgKey: 'loafers_cream', source: 'starter', warmthLevel: 2, styleTags: ['Oficina', 'Casual Chic'], wearCount: 4 },
  { id: 'st-bag-shoulder', name: 'Bolso Taupe', category: 'Accesorios', slot: 'bag', color: 'Taupe', colorHex: '#B8A695', svgKey: 'bag_shoulder', source: 'starter', warmthLevel: 2, styleTags: ['Casual Chic', 'Oficina', 'Noche'], wearCount: 8 },
];

export const STARTER_OUTFITS: Outfit[] = [
  { id: 'st-o1', title: 'Casual Chic', styleLabel: 'Casual Chic', kind: 'ootd', isFavorite: true, itemIds: ['st-top-white', 'st-blazer-camel', 'st-pants-beige', 'st-sneakers-white', 'st-bag-shoulder'] },
  { id: 'st-o2', title: 'Oficina Suave', styleLabel: 'Oficina', kind: 'idea', isFavorite: true, itemIds: ['st-top-white', 'st-blazer-camel', 'st-pants-beige', 'st-loafers-cream', 'st-bag-shoulder'] },
  { id: 'st-o3', title: 'Minimal Diario', styleLabel: 'Minimalista', kind: 'idea', isFavorite: false, itemIds: ['st-knit-stripe', 'st-jeans-light', 'st-sneakers-white', 'st-bag-shoulder'] },
  { id: 'st-o4', title: 'Noche Clásica', styleLabel: 'Noche', kind: 'idea', isFavorite: true, itemIds: ['st-dress-black', 'st-loafers-cream', 'st-bag-shoulder'] },
  { id: 'st-o5', title: 'Midi & Blazer', styleLabel: 'Oficina', kind: 'ootd', isFavorite: false, itemIds: ['st-top-white', 'st-blazer-camel', 'st-skirt-pleated', 'st-loafers-cream'] },
  { id: 'st-o6', title: 'Denim Relax', styleLabel: 'Minimalista', kind: 'idea', isFavorite: false, itemIds: ['st-knit-stripe', 'st-jeans-light', 'st-loafers-cream', 'st-bag-shoulder'] },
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
  'Casual Chic': { torso: 'top_white', legs: 'pants_beige', dress: null, outer: 'blazer_camel', shoes: 'sneakers_white', bag: 'bag_shoulder', glasses: null },
  Oficina:       { torso: 'top_white', legs: 'pants_beige', dress: null, outer: 'blazer_camel', shoes: 'loafers_cream', bag: 'bag_shoulder', glasses: null },
  Minimalista:   { torso: 'knit_stripe', legs: 'jeans_light', dress: null, outer: null, shoes: 'sneakers_white', bag: 'bag_shoulder', glasses: null },
  Noche:         { torso: null, legs: null, dress: 'dress_black', outer: null, shoes: 'loafers_cream', bag: 'bag_shoulder', glasses: null },
  Lluvia:        { torso: 'knit_stripe', legs: 'jeans_light', dress: null, outer: 'blazer_camel', shoes: 'loafers_cream', bag: 'bag_shoulder', glasses: null },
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
