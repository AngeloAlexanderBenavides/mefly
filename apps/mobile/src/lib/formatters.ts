import { Ionicons } from '@expo/vector-icons';

export const DAYS_ES_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] as const;
export const MONTHS_ES_SHORT = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
] as const;

export function toIsoDate(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function formatShortDateEs(date: Date = new Date()): string {
  return `${date.getDate()} ${MONTHS_ES_SHORT[date.getMonth()]}`;
}

export function formatDayLabelEs(date: Date): string {
  return `${DAYS_ES_SHORT[date.getDay()]} ${date.getDate()} ${MONTHS_ES_SHORT[date.getMonth()]}`;
}

export function resolveWeatherIonicon(
  code?: number | null,
  rain?: boolean
): keyof typeof Ionicons.glyphMap {
  if (rain || (code != null && code >= 51)) return 'rainy-outline';
  if (code === 0) return 'sunny-outline';
  if (code != null && code <= 2) return 'partly-sunny-outline';
  return 'cloudy-outline';
}
