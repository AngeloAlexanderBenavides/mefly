import { CityPreset, EquippedMap, Garment, GarmentSlot, PhotoCandidate, PublicProfileData, TryOnResult, WeatherData } from '../types/models';
import { buildDefaultWeather } from './starterCloset';

const EXPLICIT_API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
const isLocalHostWeb =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
export const API_BASE_URL = EXPLICIT_API_URL || (isLocalHostWeb ? 'http://localhost:8000' : 'https://mefly-ecc.vercel.app');

export async function fetchWeather(city: CityPreset): Promise<WeatherData> {
  if (API_BASE_URL) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const url = `${API_BASE_URL}/api/weather?lat=${city.lat}&lon=${city.lon}&city=${encodeURIComponent(city.name)}`;
      const res = await fetch(url, { signal: controller.signal });
      if (res.ok) return (await res.json()) as WeatherData;
    } catch {
      // Fall through to direct HTTPS Open-Meteo
    } finally {
      clearTimeout(timeout);
    }
  }

  // Graceful direct Open-Meteo HTTPS fallback so live weather works on Vercel without FastAPI
  try {
    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=5`;
    const omRes = await fetch(omUrl);
    if (!omRes.ok) throw new Error('Open-Meteo error');
    const data = await omRes.json();
    const temp = Math.round(data?.current?.temperature_2m ?? 22);
    const code = Number(data?.current?.weather_code ?? 1);
    const rain = code >= 51;
    const icon = rain ? '🌧' : code === 0 ? '☀' : code <= 2 ? '⛅' : '☁';
    const cond = rain ? 'Lluvia' : code === 0 ? 'Despejado' : code <= 2 ? 'Parcial' : 'Nublado';
    return {
      city: city.name,
      source: 'open-meteo-direct',
      current: {
        temp_c: temp,
        feels_like_c: Math.round(data?.current?.apparent_temperature ?? temp),
        wind_kmh: Math.round(data?.current?.wind_speed_10m ?? 8),
        weather_code: code,
        icon,
        condition: cond,
      },
      flags: {
        needs_outerwear: temp <= 21 || rain,
        rain_risk: rain,
        warm_day: temp >= 25 && !rain,
      },
      whisper: rain
        ? 'Lluvia en el radar · prioriza abrigo y calzado cerrado'
        : temp <= 14
          ? 'Día frío · suma abrigo o chaqueta cálida'
          : temp <= 20
            ? 'Tarde fresca · ideal con capa ligera'
            : 'Clima ideal · perfecto para looks neutros',
      daily: (data?.daily?.time ?? []).map((dateStr: string, idx: number) => {
        const dc = Number(data?.daily?.weather_code?.[idx] ?? 1);
        const dr = dc >= 51;
        return {
          date: dateStr,
          temp_max: Math.round(data?.daily?.temperature_2m_max?.[idx] ?? temp),
          temp_min: Math.round(data?.daily?.temperature_2m_min?.[idx] ?? temp - 6),
          weather_code: dc,
          icon: dr ? '🌧' : dc === 0 ? '☀' : dc <= 2 ? '⛅' : '☁',
          condition: dr ? 'Lluvia' : dc === 0 ? 'Despejado' : 'Parcial',
          rain_risk: dr,
        };
      }),
    };
  } catch {
    return buildDefaultWeather(city.name);
  }
}

export async function fetchDailyRecommendation(params: {
  garments: Garment[];
  mood: string;
  weather: WeatherData;
  lockedSlots: string[];
  currentEquipped: EquippedMap;
}): Promise<{ equipped: EquippedMap; reason: string } | null> {
  if (!API_BASE_URL) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`${API_BASE_URL}/api/recommendations/daily`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        garments: params.garments.map((g) => ({
          id: g.id,
          name: g.name,
          category: g.category,
          slot: g.slot,
          color: g.color,
          warmth_level: g.warmthLevel,
          style_tags: g.styleTags,
          wear_count: g.wearCount,
        })),
        mood: params.mood,
        weather: {
          temp_c: params.weather.current.temp_c,
          needs_outerwear: params.weather.flags.needs_outerwear,
          rain_risk: params.weather.flags.rain_risk,
          warm_day: params.weather.flags.warm_day,
        },
        locked_slots: params.lockedSlots,
        current_equipped: params.currentEquipped,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return { equipped: data.equipped as EquippedMap, reason: String(data.reason ?? '') };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export type ExtractionPhase =
  | 'checking_queue'
  | 'queued'
  | 'uploading'
  | 'processing'
  | 'retrying'
  | 'done';

export interface ExtractionProgressEvent {
  phase: ExtractionPhase;
  queuePosition?: number;
  estimatedWaitSeconds?: number;
  retryAttempt?: number;
  maxRetries?: number;
  countdownSeconds?: number;
  message?: string;
}

export interface PhotoQueueStatus {
  active_jobs: number;
  queued_jobs: number;
  max_concurrent?: number;
  max_queued?: number;
  is_busy: boolean;
  estimated_wait_s: number;
}

export async function fetchPhotoQueueStatus(): Promise<PhotoQueueStatus | null> {
  if (!API_BASE_URL) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const res = await fetch(`${API_BASE_URL}/api/photos/queue-status`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as PhotoQueueStatus;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function createAbortError(): Error {
  const err = new Error('Extraction cancelled by user');
  err.name = 'AbortError';
  return err;
}

async function waitWithCountdown(
  seconds: number,
  onTick: (remaining: number) => void,
  signal?: AbortSignal
): Promise<void> {
  const total = Math.max(1, Math.round(seconds));
  for (let remaining = total; remaining >= 1; remaining--) {
    if (signal?.aborted) throw createAbortError();
    onTick(remaining);
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, 1000);
      const onAbort = () => {
        clearTimeout(timer);
        reject(createAbortError());
      };
      if (signal) {
        if (signal.aborted) {
          clearTimeout(timer);
          reject(createAbortError());
          return;
        }
        signal.addEventListener('abort', onAbort, { once: true });
      }
    });
  }
}

export async function analyzeOutfitPhoto(
  uri: string,
  filename = 'outfit.jpg',
  options?: {
    mode?: 'single' | 'outfit';
    slot?: GarmentSlot;
    onProgress?: (ev: ExtractionProgressEvent) => void;
    signal?: AbortSignal;
  }
): Promise<{ candidates: PhotoCandidate[]; provider: string; note: string }> {
  const onProgress = options?.onProgress;
  const externalSignal = options?.signal;
  const single = options?.mode === 'single';
  const slot: GarmentSlot = options?.slot ?? 'torso';
  const labelMap: Record<GarmentSlot, string> = {
    torso: 'Top',
    outer: 'Abrigo',
    legs: 'Inferior',
    dress: 'Vestido',
    shoes: 'Calzado',
    bag: 'Bolso',
    glasses: 'Gafas',
  };
  const fallbackResult = {
    candidates: single
      ? [
          {
            name: `${labelMap[slot]} Real`,
            category: slot === 'outer' ? 'Abrigos' : slot === 'legs' ? 'Inferiores' : slot === 'dress' ? 'Vestidos' : slot === 'shoes' ? 'Calzado' : slot === 'bag' ? 'Accesorios' : 'Tops',
            slot,
            color: 'Neutro',
            color_hex: '#D9C5A7',
            svg_key: slot === 'outer' ? 'blazer_camel' : slot === 'legs' ? 'pants_beige' : slot === 'dress' ? 'dress_black' : slot === 'shoes' ? 'sneakers_white' : slot === 'bag' ? 'bag_shoulder' : 'top_white',
            confidence: 0.85,
            warmth_level: 2,
            style_tags: ['Casual Chic'],
            cutout_data_url: null,
            selected: true,
          } as PhotoCandidate,
        ]
      : [
          { name: 'Top Blanco', category: 'Tops', slot: 'torso', color: 'Blanco', color_hex: '#FFFFFF', svg_key: 'top_white', confidence: 0.9, warmth_level: 1, style_tags: ['Casual Chic'], selected: true } as PhotoCandidate,
          { name: 'Wide-Leg Beige', category: 'Inferiores', slot: 'legs', color: 'Beige', color_hex: '#D9C5A7', svg_key: 'pants_beige', confidence: 0.88, warmth_level: 2, style_tags: ['Casual Chic'], selected: true } as PhotoCandidate,
          { name: 'Tenis Blancos', category: 'Calzado', slot: 'shoes', color: 'Blanco', color_hex: '#FFFFFF', svg_key: 'sneakers_white', confidence: 0.85, warmth_level: 2, style_tags: ['Urbano'], selected: true } as PhotoCandidate,
        ],
    provider: 'offline_fallback',
    note: API_BASE_URL
      ? 'No pudimos conectar con el estudio IA ahora mismo — guardamos una sugerencia editable local.'
      : 'Vista previa sin backend remoto — puedes editar el nombre y colgar tu prenda en el clóset.',
  };

  if (!API_BASE_URL) return fallbackResult;

  if (externalSignal?.aborted) throw createAbortError();

  // Quick non-blocking queue occupancy check before uploading
  onProgress?.({ phase: 'checking_queue' });
  const queueStatus = await fetchPhotoQueueStatus();
  if (externalSignal?.aborted) throw createAbortError();

  if (queueStatus?.is_busy) {
    onProgress?.({
      phase: 'queued',
      queuePosition: queueStatus.queued_jobs + 1,
      estimatedWaitSeconds: queueStatus.estimated_wait_s || 8,
      message: 'Los agentes IA están atendiendo otras fotos. Ya guardamos tu turno en la fila.',
    });
  }

  const form = new FormData();
  if (uri.startsWith('blob:') || uri.startsWith('data:') || uri.startsWith('http')) {
    const blobResp = await fetch(uri);
    const blob = await blobResp.blob();
    form.append('file', blob, filename);
  } else {
    form.append('file', { uri, name: filename, type: 'image/jpeg' } as unknown as Blob);
  }
  form.append('mode', options?.mode ?? 'outfit');
  form.append('slot', options?.slot ?? 'torso');

  const MAX_RETRIES = 3;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    if (externalSignal?.aborted) throw createAbortError();

    if (!queueStatus?.is_busy || attempt > 1) {
      onProgress?.({ phase: 'uploading' });
    }

    const reqController = new AbortController();
    const onExternalAbort = () => reqController.abort();
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
    const timeout = setTimeout(() => reqController.abort(), 55000);

    try {
      const uploadingTimer = setTimeout(() => {
        if (!queueStatus?.is_busy || attempt > 1) {
          onProgress?.({ phase: 'processing' });
        }
      }, 350);

      let res: Response;
      try {
        res = await fetch(`${API_BASE_URL}/api/photos/analyze`, {
          method: 'POST',
          body: form,
          signal: reqController.signal,
        });
      } finally {
        clearTimeout(uploadingTimer);
      }

      if (res.status === 429 || res.status === 503) {
        let retryAfter = 6;
        let queuePosition = attempt + 1;
        let busyMessage = 'Los agentes IA están con alta demanda. Reintentando tu turno automáticamente…';
        try {
          const errJson = (await res.json()) as {
            retry_after_seconds?: number;
            queue_position?: number;
            message?: string;
          };
          if (typeof errJson.retry_after_seconds === 'number' && errJson.retry_after_seconds > 0) {
            retryAfter = Math.min(15, Math.max(2, errJson.retry_after_seconds));
          }
          if (typeof errJson.queue_position === 'number' && errJson.queue_position > 0) {
            queuePosition = errJson.queue_position;
          }
          if (errJson.message) busyMessage = errJson.message;
        } catch {
          const hdr = res.headers.get('retry-after');
          if (hdr) {
            const parsed = Number(hdr);
            if (Number.isFinite(parsed) && parsed > 0) {
              retryAfter = Math.min(15, Math.max(2, Math.round(parsed)));
            }
          }
        }

        if (attempt < MAX_RETRIES) {
          await waitWithCountdown(
            retryAfter,
            (remaining) => {
              onProgress?.({
                phase: 'retrying',
                retryAttempt: attempt,
                maxRetries: MAX_RETRIES,
                countdownSeconds: remaining,
                queuePosition,
                estimatedWaitSeconds: remaining,
                message: busyMessage,
              });
            },
            externalSignal
          );
          continue;
        }
        return fallbackResult;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      onProgress?.({ phase: 'done' });
      return {
        candidates: (data.candidates ?? []).map((c: PhotoCandidate) => ({ ...c, selected: true })),
        provider: String(data.provider ?? 'local_cutout'),
        note: String(data.ai_ready_note ?? ''),
      };
    } catch (err) {
      if (externalSignal?.aborted || (err instanceof Error && err.name === 'AbortError' && externalSignal?.aborted)) {
        throw createAbortError();
      }
      if (attempt < MAX_RETRIES) {
        await waitWithCountdown(
          3,
          (remaining) => {
            onProgress?.({
              phase: 'retrying',
              retryAttempt: attempt,
              maxRetries: MAX_RETRIES,
              countdownSeconds: remaining,
              message: 'Reconectando con el estudio IA…',
            });
          },
          externalSignal
        );
        continue;
      }
      return fallbackResult;
    } finally {
      clearTimeout(timeout);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    }
  }

  return fallbackResult;
}

export async function requestAvatarTryOn(
  items: Garment[],
  mood: string
): Promise<TryOnResult | null> {
  if (!API_BASE_URL) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const res = await fetch(`${API_BASE_URL}/api/avatar/try-on`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        mood,
        items: items.map((g) => ({
          id: g.id,
          slot: g.slot,
          name: g.name,
          svg_key: g.svgKey,
          image_data_url: g.imageUrl && g.imageUrl.startsWith('data:image/') ? g.imageUrl : null,
        })),
      }),
    });
    if (!res.ok) return null;
    return (await res.json()) as TryOnResult;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchPublicProfile(slug: string): Promise<PublicProfileData | null> {
  const clean = slug.trim().toLowerCase();
  if (!clean || !API_BASE_URL) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/profiles/public/${encodeURIComponent(clean)}`,
      { signal: controller.signal }
    );
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return (await res.json()) as PublicProfileData;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
