import { ImageSourcePropType } from 'react-native';

export const ONBOARDING_HERO: ImageSourcePropType = require('../../assets/fashion/onboarding-hero.webp');
export const LOGO_CLEAN: ImageSourcePropType = require('../../assets/brand/logo-me-fly-clean.png');

export const AVATAR_LOOKS: Record<string, ImageSourcePropType> = {
  'Casual Chic': require('../../assets/fashion/avatar-casual.webp'),
  Oficina: require('../../assets/fashion/avatar-oficina.webp'),
  Minimalista: require('../../assets/fashion/avatar-minimal.webp'),
  Noche: require('../../assets/fashion/avatar-noche.webp'),
  Lluvia: require('../../assets/fashion/avatar-minimal.webp'),
  Boho: require('../../assets/fashion/avatar-oficina.webp'),
  Streetwear: require('../../assets/fashion/avatar-casual.webp'),
};

const GARMENT_IMAGES: Record<string, ImageSourcePropType> = {
  top_white: require('../../assets/fashion/layers/knit_stripe.webp'),
  knit_stripe: require('../../assets/fashion/layers/knit_stripe.webp'),
  blazer_camel: require('../../assets/fashion/item-blazer-camel.webp'),
  pants_beige: require('../../assets/fashion/item-pants-beige.webp'),
  jeans_light: require('../../assets/fashion/item-jeans-light.webp'),
  skirt_pleated: require('../../assets/fashion/item-skirt-pleated.webp'),
  dress_black: require('../../assets/fashion/item-dress-black.webp'),
  sneakers_white: require('../../assets/fashion/item-sneakers-white.webp'),
  loafers_cream: require('../../assets/fashion/item-loafers-cream.webp'),
  bag_shoulder: require('../../assets/fashion/item-bag-shoulder.webp'),
};

const GARMENT_LAYERS: Record<string, ImageSourcePropType> = {
  top_white: require('../../assets/fashion/layers/knit_stripe.webp'),
  knit_stripe: require('../../assets/fashion/layers/knit_stripe.webp'),
  blazer_camel: require('../../assets/fashion/layers/blazer_camel.webp'),
  pants_beige: require('../../assets/fashion/layers/pants_beige.webp'),
  jeans_light: require('../../assets/fashion/layers/jeans_light.webp'),
  skirt_pleated: require('../../assets/fashion/layers/skirt_pleated.webp'),
  dress_black: require('../../assets/fashion/layers/dress_black.webp'),
  sneakers_white: require('../../assets/fashion/layers/sneakers_white.webp'),
  loafers_cream: require('../../assets/fashion/layers/loafers_cream.webp'),
  bag_shoulder: require('../../assets/fashion/layers/bag_shoulder.webp'),
};

export function resolveGarmentImage(svgKey: string): ImageSourcePropType {
  return GARMENT_IMAGES[svgKey] ?? GARMENT_IMAGES.top_white;
}

export function resolveGarmentLayer(svgKey: string): ImageSourcePropType {
  return GARMENT_LAYERS[svgKey] ?? GARMENT_LAYERS.top_white;
}
