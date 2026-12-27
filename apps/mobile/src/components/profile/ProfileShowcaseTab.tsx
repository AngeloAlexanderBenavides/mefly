import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FlatlayCollage } from '../FlatlayCollage';
import { colors, fonts } from '../../theme/tokens';
import type { Garment, Outfit } from '../../types/models';

interface ProfileShowcaseTabProps {
  outfits: Outfit[];
  garments: Garment[];
  onSelectOutfit: (outfitId: string) => void;
  onCreateLook: () => void;
  onOpenStoryCard: () => void;
}

export function ProfileShowcaseTab({
  outfits,
  garments,
  onSelectOutfit,
  onCreateLook,
  onOpenStoryCard,
}: ProfileShowcaseTabProps) {
  const visibleOutfits = outfits.slice(0, 6);
  const showAddTile = visibleOutfits.length < 3;
  const emptyPadCount = showAddTile ? Math.max(0, 2 - visibleOutfits.length) : 0;

  return (
    <View style={styles.root}>
      <View style={styles.grid}>
        {visibleOutfits.map((outfit) => (
          <Pressable
            key={outfit.id}
            style={({ pressed }) => [
              styles.tile,
              pressed && styles.tilePressed,
            ]}
            onPress={() => onSelectOutfit(outfit.id)}
            accessibilityRole="button"
            accessibilityLabel={`Ver look ${outfit.title}`}
          >
            <View style={styles.collageWrap}>
              <FlatlayCollage
                itemIds={outfit.itemIds.slice(0, 3)}
                garments={garments}
                size={76}
              />
            </View>
            <Text style={styles.tileTag} numberOfLines={1}>
              {outfit.styleLabel || outfit.title}
            </Text>
          </Pressable>
        ))}

        {showAddTile && (
          <Pressable
            style={({ pressed }) => [
              styles.tile,
              styles.addTile,
              pressed && styles.tilePressed,
            ]}
            onPress={onCreateLook}
            accessibilityRole="button"
            accessibilityLabel="Crear nuevo look"
          >
            <View style={styles.addCircle}>
              <Ionicons name="add" size={20} color={colors.accentPrimaryHover} />
            </View>
            <Text style={styles.addText}>Crear look</Text>
          </Pressable>
        )}

        {Array.from({ length: emptyPadCount }).map((_, idx) => (
          <View key={`pad-${idx}`} style={styles.tileSpacer} />
        ))}
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.banner,
          pressed && { opacity: 0.88 },
        ]}
        onPress={onOpenStoryCard}
        accessibilityRole="button"
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>Tarjeta editorial de tu estilo</Text>
          <Text style={styles.bannerSub}>
            Genera una tarjeta 9:16 lista para historias
          </Text>
        </View>
        <Text style={styles.bannerAction}>Crear ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tile: {
    width: '31.6%',
    aspectRatio: 3 / 4,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.72)',
    borderRadius: 14,
    paddingHorizontal: 6,
    paddingTop: 10,
    paddingBottom: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tilePressed: {
    borderColor: colors.accentPrimary,
    transform: [{ scale: 0.98 }],
  },
  collageWrap: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tileTag: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textSecondary,
    marginTop: 4,
  },
  addTile: {
    borderStyle: 'dashed',
    borderColor: colors.borderSubtle,
    backgroundColor: 'rgba(250, 248, 245, 0.7)',
    justifyContent: 'center',
    gap: 6,
  },
  addCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3E5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  tileSpacer: {
    width: '31.6%',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.65)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  bannerTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  bannerSub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  bannerAction: {
    fontFamily: fonts.uiBold,
    fontSize: 12.5,
    color: colors.accentPrimaryHover,
  },
});
