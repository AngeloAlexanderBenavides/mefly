import type { CityPreset } from '../types/models';

export interface CountryLocation {
  code: string;
  name: string;
  flag: string;
  cities: CityPreset[];
}

export const COUNTRIES: CountryLocation[] = [
  {
    code: 'EC',
    name: 'Ecuador',
    flag: '🇪🇨',
    cities: [
      { name: 'Quito', lat: -0.1807, lon: -78.4678 },
      { name: 'Guayaquil', lat: -2.1894, lon: -79.8891 },
      { name: 'Cuenca', lat: -2.9001, lon: -79.0059 },
      { name: 'Manta', lat: -0.9677, lon: -80.7089 },
    ],
  },
  {
    code: 'CO',
    name: 'Colombia',
    flag: '🇨🇴',
    cities: [
      { name: 'Bogotá', lat: 4.711, lon: -74.0721 },
      { name: 'Medellín', lat: 6.2442, lon: -75.5812 },
      { name: 'Cali', lat: 3.4516, lon: -76.532 },
      { name: 'Barranquilla', lat: 10.9685, lon: -74.7813 },
    ],
  },
  {
    code: 'MX',
    name: 'México',
    flag: '🇲🇽',
    cities: [
      { name: 'CDMX', lat: 19.4326, lon: -99.1332 },
      { name: 'Guadalajara', lat: 20.6597, lon: -103.3496 },
      { name: 'Monterrey', lat: 25.6866, lon: -100.3161 },
      { name: 'Puebla', lat: 19.0414, lon: -98.2063 },
    ],
  },
  {
    code: 'PE',
    name: 'Perú',
    flag: '🇵🇪',
    cities: [
      { name: 'Lima', lat: -12.0464, lon: -77.0428 },
      { name: 'Arequipa', lat: -16.409, lon: -71.5375 },
      { name: 'Cusco', lat: -13.5319, lon: -71.9675 },
    ],
  },
  {
    code: 'AR',
    name: 'Argentina',
    flag: '🇦🇷',
    cities: [
      { name: 'Buenos Aires', lat: -34.6037, lon: -58.3816 },
      { name: 'Córdoba', lat: -31.4201, lon: -64.1888 },
      { name: 'Rosario', lat: -32.9442, lon: -60.6505 },
      { name: 'Mendoza', lat: -32.8895, lon: -68.8458 },
    ],
  },
  {
    code: 'CL',
    name: 'Chile',
    flag: '🇨🇱',
    cities: [
      { name: 'Santiago', lat: -33.4489, lon: -70.6693 },
      { name: 'Valparaíso', lat: -33.0472, lon: -71.6127 },
      { name: 'Concepción', lat: -36.8201, lon: -73.0444 },
    ],
  },
  {
    code: 'BO',
    name: 'Bolivia',
    flag: '🇧🇴',
    cities: [
      { name: 'La Paz', lat: -16.4897, lon: -68.1193 },
      { name: 'Santa Cruz', lat: -17.7833, lon: -63.1821 },
      { name: 'Cochabamba', lat: -17.3935, lon: -66.157 },
    ],
  },
  {
    code: 'PY',
    name: 'Paraguay',
    flag: '🇵🇾',
    cities: [
      { name: 'Asunción', lat: -25.2637, lon: -57.5759 },
      { name: 'Ciudad del Este', lat: -25.5097, lon: -54.6111 },
    ],
  },
  {
    code: 'UY',
    name: 'Uruguay',
    flag: '🇺🇾',
    cities: [
      { name: 'Montevideo', lat: -34.9011, lon: -56.1645 },
      { name: 'Punta del Este', lat: -34.9667, lon: -54.95 },
    ],
  },
  {
    code: 'VE',
    name: 'Venezuela',
    flag: '🇻🇪',
    cities: [
      { name: 'Caracas', lat: 10.4806, lon: -66.9036 },
      { name: 'Valencia', lat: 10.162, lon: -67.9918 },
      { name: 'Maracaibo', lat: 10.6666, lon: -71.6124 },
    ],
  },
  {
    code: 'PA',
    name: 'Panamá',
    flag: '🇵🇦',
    cities: [
      { name: 'Ciudad de Panamá', lat: 8.9824, lon: -79.5199 },
      { name: 'David', lat: 8.4273, lon: -82.4309 },
    ],
  },
  {
    code: 'CR',
    name: 'Costa Rica',
    flag: '🇨🇷',
    cities: [
      { name: 'San José', lat: 9.9281, lon: -84.0907 },
      { name: 'Heredia', lat: 9.9981, lon: -84.1197 },
    ],
  },
  {
    code: 'GT',
    name: 'Guatemala',
    flag: '🇬🇹',
    cities: [
      { name: 'Ciudad de Guatemala', lat: 14.6349, lon: -90.5069 },
      { name: 'Antigua', lat: 14.5586, lon: -90.7295 },
    ],
  },
  {
    code: 'HN',
    name: 'Honduras',
    flag: '🇭🇳',
    cities: [
      { name: 'Tegucigalpa', lat: 14.0723, lon: -87.1921 },
      { name: 'San Pedro Sula', lat: 15.5042, lon: -88.025 },
    ],
  },
  {
    code: 'SV',
    name: 'El Salvador',
    flag: '🇸🇻',
    cities: [
      { name: 'San Salvador', lat: 13.6929, lon: -89.2182 },
      { name: 'Santa Ana', lat: 13.9946, lon: -89.5597 },
    ],
  },
  {
    code: 'NI',
    name: 'Nicaragua',
    flag: '🇳🇮',
    cities: [
      { name: 'Managua', lat: 12.1149, lon: -86.2362 },
      { name: 'León', lat: 12.4379, lon: -86.878 },
    ],
  },
  {
    code: 'DO',
    name: 'República Dominicana',
    flag: '🇩🇴',
    cities: [
      { name: 'Santo Domingo', lat: 18.4861, lon: -69.9312 },
      { name: 'Santiago', lat: 19.4517, lon: -70.697 },
    ],
  },
  {
    code: 'PR',
    name: 'Puerto Rico',
    flag: '🇵🇷',
    cities: [
      { name: 'San Juan', lat: 18.4655, lon: -66.1057 },
      { name: 'Ponce', lat: 18.0111, lon: -66.6141 },
    ],
  },
  {
    code: 'BR',
    name: 'Brasil',
    flag: '🇧🇷',
    cities: [
      { name: 'São Paulo', lat: -23.5505, lon: -46.6333 },
      { name: 'Río de Janeiro', lat: -22.9068, lon: -43.1729 },
      { name: 'Brasilia', lat: -15.8267, lon: -47.9218 },
    ],
  },
  {
    code: 'ES',
    name: 'España',
    flag: '🇪🇸',
    cities: [
      { name: 'Madrid', lat: 40.4168, lon: -3.7038 },
      { name: 'Barcelona', lat: 41.3874, lon: 2.1686 },
      { name: 'Valencia', lat: 39.4699, lon: -0.3763 },
      { name: 'Sevilla', lat: 37.3891, lon: -5.9845 },
    ],
  },
  {
    code: 'US',
    name: 'Estados Unidos',
    flag: '🇺🇸',
    cities: [
      { name: 'Miami', lat: 25.7617, lon: -80.1918 },
      { name: 'Nueva York', lat: 40.7128, lon: -74.006 },
      { name: 'Los Ángeles', lat: 34.0522, lon: -118.2437 },
      { name: 'Houston', lat: 29.7604, lon: -95.3698 },
    ],
  },
  {
    code: 'CA',
    name: 'Canadá',
    flag: '🇨🇦',
    cities: [
      { name: 'Toronto', lat: 43.6532, lon: -79.3832 },
      { name: 'Montreal', lat: 45.5017, lon: -73.5673 },
      { name: 'Vancouver', lat: 49.2827, lon: -123.1207 },
    ],
  },
  {
    code: 'GB',
    name: 'Reino Unido',
    flag: '🇬🇧',
    cities: [
      { name: 'Londres', lat: 51.5072, lon: -0.1276 },
      { name: 'Mánchester', lat: 53.4808, lon: -2.2426 },
    ],
  },
  {
    code: 'FR',
    name: 'Francia',
    flag: '🇫🇷',
    cities: [
      { name: 'París', lat: 48.8566, lon: 2.3522 },
      { name: 'Lyon', lat: 45.764, lon: 4.8357 },
    ],
  },
  {
    code: 'IT',
    name: 'Italia',
    flag: '🇮🇹',
    cities: [
      { name: 'Milán', lat: 45.4642, lon: 9.19 },
      { name: 'Roma', lat: 41.9028, lon: 12.4964 },
    ],
  },
  {
    code: 'DE',
    name: 'Alemania',
    flag: '🇩🇪',
    cities: [
      { name: 'Berlín', lat: 52.52, lon: 13.405 },
      { name: 'Múnich', lat: 48.1351, lon: 11.582 },
    ],
  },
];

export function findCountryByName(name?: string | null): CountryLocation {
  if (!name) return COUNTRIES[0];
  const lower = name.trim().toLowerCase();
  return COUNTRIES.find((c) => c.name.toLowerCase() === lower) ?? COUNTRIES[0];
}

export function findCountryByCity(cityName?: string | null): CountryLocation {
  if (!cityName) return COUNTRIES[0];
  const lower = cityName.trim().toLowerCase();
  return (
    COUNTRIES.find((c) => c.cities.some((ct) => ct.name.toLowerCase() === lower)) ??
    COUNTRIES[0]
  );
}

export function countryCodeToFlag(code?: string | null): string {
  if (!code || code.trim().length !== 2) return '🌎';
  const upper = code.trim().toUpperCase();
  const base = 127397;
  return String.fromCodePoint(base + upper.charCodeAt(0), base + upper.charCodeAt(1));
}

export function findOrCreateCountry(
  code?: string | null,
  name?: string | null,
  fallbackCity?: CityPreset
): CountryLocation {
  const cleanCode = (code ?? '').trim().toUpperCase();
  const cleanName = (name ?? '').trim();

  if (cleanCode) {
    const byCode = COUNTRIES.find((c) => c.code.toUpperCase() === cleanCode);
    if (byCode) return byCode;
  }
  if (cleanName) {
    const byName = COUNTRIES.find(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (byName) return byName;
  }
  return {
    code: cleanCode || 'XX',
    name: cleanName || 'Tu país',
    flag: countryCodeToFlag(cleanCode),
    cities: fallbackCity ? [fallbackCity] : COUNTRIES[0].cities,
  };
}

export interface CitySearchResult {
  name: string;
  countryName: string;
  countryCode: string;
  admin1?: string;
  lat: number;
  lon: number;
}

export async function searchCitiesWorldwide(
  query: string,
  countryCode?: string
): Promise<CitySearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=8&language=es&format=json`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const raw: Array<Record<string, unknown>> = Array.isArray(data?.results)
      ? data.results
      : [];
    const mapped: CitySearchResult[] = raw
      .map((r) => ({
        name: String(r.name ?? '').trim(),
        countryName: String(r.country ?? '').trim(),
        countryCode: String(r.country_code ?? '').trim().toUpperCase(),
        admin1: r.admin1 ? String(r.admin1).trim() : undefined,
        lat: Number(r.latitude),
        lon: Number(r.longitude),
      }))
      .filter((r) => r.name && Number.isFinite(r.lat) && Number.isFinite(r.lon));

    if (countryCode && countryCode.length === 2) {
      const upper = countryCode.toUpperCase();
      mapped.sort((a, b) => {
        const am = a.countryCode === upper ? 0 : 1;
        const bm = b.countryCode === upper ? 0 : 1;
        return am - bm;
      });
    }
    return mapped.slice(0, 6);
  } catch {
    return [];
  }
}

export interface DetectedLocation {
  city: CityPreset;
  countryName: string;
  countryCode: string;
  source: 'gps' | 'ip';
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function detectLocationByIp(): Promise<DetectedLocation | null> {
  try {
    const res = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 4500);
    if (!res.ok) return null;
    const data = await res.json();
    const lat = Number(data?.latitude);
    const lon = Number(data?.longitude);
    const cityName = String(data?.city ?? data?.region ?? '').trim();
    const countryName = String(data?.country ?? '').trim();
    const countryCode = String(data?.country_code ?? '').trim().toUpperCase();
    if (!cityName || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return {
      city: { name: cityName, lat, lon },
      countryName: countryName || findOrCreateCountry(countryCode).name,
      countryCode,
      source: 'ip',
    };
  } catch {
    return null;
  }
}

export async function detectUserLocation(): Promise<DetectedLocation | null> {
  // 1. Try precise browser/device GPS + free reverse geocoding
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const coords = await new Promise<{ latitude: number; longitude: number }>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve(pos.coords),
            (err) => reject(err),
            { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
          );
        }
      );
      const revUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.latitude}&longitude=${coords.longitude}&localityLanguage=es`;
      const revRes = await fetchWithTimeout(revUrl, 5000);
      if (revRes.ok) {
        const data = await revRes.json();
        const cityName = String(
          data?.city || data?.locality || data?.principalSubdivision || ''
        ).trim();
        const countryName = String(data?.countryName || '').trim();
        const countryCode = String(data?.countryCode || '').trim().toUpperCase();
        if (cityName) {
          return {
            city: { name: cityName, lat: coords.latitude, lon: coords.longitude },
            countryName: countryName || findOrCreateCountry(countryCode).name,
            countryCode,
            source: 'gps',
          };
        }
      }
    } catch {
      // User denied GPS or timed out — fall through to silent IP lookup
    }
  }

  // 2. Fallback to HTTPS IP geolocation
  return detectLocationByIp();
}
