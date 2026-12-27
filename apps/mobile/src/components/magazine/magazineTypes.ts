import type { ImageSourcePropType } from 'react-native';
import { resolveGarmentLayer } from '../../lib/fashionAssets';
import type { Garment } from '../../types/models';

export type MagazineTemplate =
  | 'catalog'
  | 'editorial'
  | 'studio'
  | 'polaroid'
  | 'minimal'
  | 'noir'
  | 'split'
  | 'ticket'
  | 'atelier'
  | 'scrapbook'
  | 'palette'
  | 'strip'
  | 'aura'
  | 'sport'
  | 'gala'
  | 'sunlit';

export interface MagazineLookData {
  title: string;
  styleLabel: string;
  items: Garment[];
  dateLabel: string;
  tempC: number;
  cityName: string;
  issueNumber: number;
}

export function resolveGarmentCutout(g: Garment): ImageSourcePropType {
  return g.imageUrl ? { uri: g.imageUrl } : resolveGarmentLayer(g.svgKey);
}
