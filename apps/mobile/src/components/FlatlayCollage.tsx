import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { resolveGarmentImage } from '../lib/fashionAssets';
import { Garment } from '../types/models';

interface Props {
  itemIds: string[];
  garments: Garment[];
  size?: number;
}

export function FlatlayCollage({ itemIds, garments }: Props) {
  const items = itemIds
    .map((id) => garments.find((g) => g.id === id))
    .filter((g): g is Garment => Boolean(g))
    .slice(0, 4);

  if (items.length <= 1) {
    const only = items[0];
    return (
      <View style={styles.single}>
        {only && (
          <Image
            source={only.imageUrl ? { uri: only.imageUrl } : resolveGarmentImage(only.svgKey)}
            style={styles.fullImg}
            resizeMode="contain"
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {items.map((g) => (
        <View key={g.id} style={styles.cell}>
          <Image
            source={g.imageUrl ? { uri: g.imageUrl } : resolveGarmentImage(g.svgKey)}
            style={styles.fullImg}
            resizeMode="cover"
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  single: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F7F4EF',
  },
  grid: {
    flex: 1,
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#EFEAE2',
  },
  cell: {
    width: '48.8%',
    height: '48.8%',
    backgroundColor: '#F7F4EF',
    overflow: 'hidden',
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
});
