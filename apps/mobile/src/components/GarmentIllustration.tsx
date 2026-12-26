import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { resolveGarmentImage } from '../lib/fashionAssets';

interface Props {
  svgKey: string;
  colorHex?: string;
  imageUrl?: string | null;
  size?: number;
}

export function GarmentIllustration({ svgKey, imageUrl, size = 84 }: Props) {
  const source = imageUrl ? { uri: imageUrl } : resolveGarmentImage(svgKey);
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image source={source} style={styles.img} resizeMode={imageUrl ? 'cover' : 'contain'} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F7F4EF',
  },
  img: {
    width: '100%',
    height: '100%',
  },
});
