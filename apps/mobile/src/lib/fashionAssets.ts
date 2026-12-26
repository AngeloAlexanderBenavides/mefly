import { ImageSourcePropType } from 'react-native';

export const ONBOARDING_HERO: ImageSourcePropType = require('../../assets/fashion/onboarding-hero.jpg');
export const LOGO_CLEAN: ImageSourcePropType = require('../../assets/brand/logo-me-fly-clean.png');

export const AVATAR_LOOKS: Record<string, ImageSourcePropType> = {
  'Casual Chic': require('../../assets/fashion/avatar-casual.jpg'),
  Oficina: require('../../assets/fashion/avatar-oficina.jpg'),
  Minimalista: require('../../assets/fashion/avatar-minimal.jpg'),
  Noche: require('../../assets/fashion/avatar-noche.jpg'),
  Lluvia: require('../../assets/fashion/avatar-minimal.jpg'),
  Boho: require('../../assets/fashion/avatar-oficina.jpg'),
  Streetwear: require('../../assets/fashion/avatar-casual.jpg'),
};

export const AVATAR_LOOK_SEQUENCE = [
  { key: 'Casual Chic', title: 'Casual Chic', subtitle: 'Blazer camel, wide-leg & tenis' },
  { key: 'Oficina', title: 'Oficina', subtitle: 'Sastrería suave & mocasines' },
  { key: 'Minimalista', title: 'Minimalista', subtitle: 'Punto a rayas & denim claro' },
  { key: 'Noche', title: 'Noche', subtitle: 'Vestido negro con lazo & botas' },
] as const;

export const GARMENT_IMAGES: Record<string, ImageSourcePropType> = {
  top_white: require('../../assets/fashion/item-top-white.jpg'),
  knit_stripe: require('../../assets/fashion/item-knit-stripe.jpg'),
  blazer_camel: require('../../assets/fashion/item-blazer-camel.jpg'),
  pants_beige: require('../../assets/fashion/item-pants-beige.jpg'),
  jeans_light: require('../../assets/fashion/item-jeans-light.jpg'),
  skirt_pleated: require('../../assets/fashion/item-skirt-pleated.jpg'),
  dress_black: require('../../assets/fashion/item-dress-black.jpg'),
  sneakers_white: require('../../assets/fashion/item-sneakers-white.jpg'),
  loafers_cream: require('../../assets/fashion/item-loafers-cream.jpg'),
  bag_shoulder: require('../../assets/fashion/item-bag-shoulder.jpg'),
};

export const GARMENT_LAYERS: Record<string, ImageSourcePropType> = {
  top_white: require('../../assets/fashion/layers/top_white.png'),
  knit_stripe: require('../../assets/fashion/layers/knit_stripe.png'),
  blazer_camel: require('../../assets/fashion/layers/blazer_camel.png'),
  pants_beige: require('../../assets/fashion/layers/pants_beige.png'),
  jeans_light: require('../../assets/fashion/layers/jeans_light.png'),
  skirt_pleated: require('../../assets/fashion/layers/skirt_pleated.png'),
  dress_black: require('../../assets/fashion/layers/dress_black.png'),
  sneakers_white: require('../../assets/fashion/layers/sneakers_white.png'),
  loafers_cream: require('../../assets/fashion/layers/loafers_cream.png'),
  bag_shoulder: require('../../assets/fashion/layers/bag_shoulder.png'),
};

export function resolveGarmentImage(svgKey: string): ImageSourcePropType {
  return GARMENT_IMAGES[svgKey] ?? GARMENT_IMAGES.top_white;
}

export function resolveGarmentLayer(svgKey: string): ImageSourcePropType {
  return GARMENT_LAYERS[svgKey] ?? GARMENT_LAYERS.top_white;
}

export function resolveAvatarLook(mood: string, hasDress = false): ImageSourcePropType {
  if (hasDress) return AVATAR_LOOKS.Noche;
  return AVATAR_LOOKS[mood] ?? AVATAR_LOOKS['Casual Chic'];
}
