import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { resolveGarmentLayer } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Garment } from '../../types/models';

interface WardrobeGarmentCardProps {
  garment: Garment;
  cols: 2 | 3;
  cardWidth: number;
  isEquipped: boolean;
  onPress: () => void;
  onTryOn: () => void;
  onToggleFavorite: () => void;
}

export function WardrobeGarmentCard({
  garment,
  cols,
  cardWidth,
  isEquipped,
  onPress,
  onTryOn,
  onToggleFavorite,
}: WardrobeGarmentCardProps) {
  const compact = cols === 3;
  const source = garment.imageUrl
    ? { uri: garment.imageUrl }
    : resolveGarmentLayer(garment.svgKey);
  const isFav = Boolean(garment.isFavorite);
  const isLowUse = garment.wearCount <= 2;
  const usesLabel = `${garment.wearCount} ${garment.wearCount === 1 ? 'uso' : 'usos'}`;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { width: cardWidth },
        isEquipped && styles.cardEquipped,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${garment.name}, ${garment.color}, ${usesLabel}`}
    >
      <View style={[styles.media, compact && styles.mediaCompact]}>
        <Image source={source} style={styles.image} resizeMode="contain" />

        {!compact && garment.laundryStatus === 'laundry' ? (
          <View style={styles.laundryBadge} pointerEvents="none">
            <Text style={styles.laundryText}>Lavandería</Text>
          </View>
        ) : !compact && isLowUse ? (
          <View style={styles.lowUseBadge} pointerEvents="none">
            <Text style={styles.lowUseText}>Poco uso</Text>
          </View>
        ) : null}

        <Pressable
          style={[styles.favBtn, compact && styles.favBtnCompact, isFav && styles.favBtnActive]}
          onPress={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
        >
          <Text style={[styles.favIcon, compact && styles.favIconCompact, isFav && styles.favIconActive]}>
            {isFav ? '♥' : '♡'}
          </Text>
        </Pressable>

        {!compact && (
          <Pressable
            style={({ pressed }) => [styles.tryBadge, pressed && styles.tryBadgePressed]}
            onPress={(e) => {
              e.stopPropagation();
              onTryOn();
            }}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={`Probar ${garment.name} en el clóset`}
          >
            <Text style={styles.tryText}>Probar ↗</Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.body, compact && styles.bodyCompact]}>
        <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={1}>
          {garment.name}
        </Text>
        <Text style={[styles.meta, compact && styles.metaCompact]} numberOfLines={1}>
          {garment.color} · {usesLabel}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 18,
    overflow: 'hidden',
  },
  cardEquipped: {
    borderColor: colors.accentPrimary,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    borderColor: colors.accentPrimary,
  },
  media: {
    position: 'relative',
    height: 146,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  mediaCompact: {
    height: 106,
    padding: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  lowUseBadge: {
    position: 'absolute',
    top: 9,
    left: 9,
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
  },
  lowUseText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9.5,
    color: colors.accentPrimary,
  },
  laundryBadge: {
    position: 'absolute',
    top: 9,
    left: 9,
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(240, 221, 216, 0.94)',
    borderWidth: 1,
    borderColor: colors.accentPrimary,
  },
  laundryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9.5,
    color: colors.accentPrimaryHover,
  },
  favBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.6)',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favBtnCompact: {
    width: 24,
    height: 24,
    top: 6,
    right: 6,
  },
  favBtnActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  favIcon: {
    fontSize: 13,
    lineHeight: 15,
    color: colors.textSecondary,
  },
  favIconCompact: {
    fontSize: 11,
    lineHeight: 13,
  },
  favIconActive: {
    color: colors.error,
  },
  tryBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  tryBadgePressed: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  tryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10,
    color: colors.textPrimary,
  },
  body: {
    paddingTop: 10,
    paddingBottom: 11,
    paddingHorizontal: 12,
    backgroundColor: colors.surfacePure,
  },
  bodyCompact: {
    paddingTop: 7,
    paddingBottom: 8,
    paddingHorizontal: 8,
  },
  title: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  titleCompact: {
    fontSize: 11,
  },
  meta: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
    marginTop: 2,
  },
  metaCompact: {
    fontSize: 10,
  },
});
