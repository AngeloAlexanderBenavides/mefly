import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Garment, Outfit } from '../../types/models';
import { resolveGarmentCutout } from '../magazine/magazineTypes';

interface SavedLookCardProps {
  outfit: Outfit;
  items: Garment[];
  cardWidth: number;
  onTryOn: () => void;
  onShare: () => void;
  onToggleFavorite: () => void;
}

export function SavedLookCard({
  outfit,
  items,
  cardWidth,
  onTryOn,
  onShare,
  onToggleFavorite,
}: SavedLookCardProps) {
  const displayItems = items.slice(0, 4);
  const isAsymmetric3 = displayItems.length === 3;

  return (
    <View style={[styles.card, { width: cardWidth }]}>
      <Pressable style={styles.collage} onPress={onTryOn} accessibilityRole="button">
        {isAsymmetric3 ? (
          <View style={styles.asymRow}>
            <View style={[styles.slot, styles.slotTall]}>
              <Image
                source={resolveGarmentCutout(displayItems[0])}
                style={styles.cutoutImg}
                resizeMode="contain"
              />
            </View>
            <View style={styles.asymCol}>
              <View style={styles.slotFlex}>
                <Image
                  source={resolveGarmentCutout(displayItems[1])}
                  style={styles.cutoutImg}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.slotFlex}>
                <Image
                  source={resolveGarmentCutout(displayItems[2])}
                  style={styles.cutoutImg}
                  resizeMode="contain"
                />
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.gridWrap}>
            {displayItems.map((g) => (
              <View
                key={g.id}
                style={[
                  styles.slot,
                  displayItems.length === 1
                    ? styles.slotSingle
                    : displayItems.length === 2
                      ? styles.slotHalf
                      : styles.slotQuarter,
                ]}
              >
                <Image
                  source={resolveGarmentCutout(g)}
                  style={styles.cutoutImg}
                  resizeMode="contain"
                />
              </View>
            ))}
          </View>
        )}

        <View style={styles.styleTag}>
          <Text style={styles.styleTagText}>{outfit.styleLabel.toUpperCase()}</Text>
        </View>
      </Pressable>

      <View style={styles.footer}>
        <Text style={styles.title} numberOfLines={1}>
          {outfit.title}
        </Text>
        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [styles.tryBtn, pressed && styles.tryBtnPressed]}
            onPress={onTryOn}
          >
            <Text style={styles.tryText}>Probar ↗</Text>
          </Pressable>

          <View style={styles.iconPair}>
            <Pressable
              style={styles.miniIcon}
              onPress={onShare}
              accessibilityLabel="Crear Share Card"
              hitSlop={4}
            >
              <Ionicons name="share-outline" size={13} color={colors.textSecondary} />
            </Pressable>
            <Pressable
              style={[styles.miniIcon, outfit.isFavorite && styles.miniIconSaved]}
              onPress={onToggleFavorite}
              accessibilityLabel={outfit.isFavorite ? 'Quitar de guardados' : 'Guardar look'}
              hitSlop={4}
            >
              <Ionicons
                name={outfit.isFavorite ? 'bookmark' : 'bookmark-outline'}
                size={13}
                color={outfit.isFavorite ? colors.accentPrimaryHover : colors.textSecondary}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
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
  collage: {
    position: 'relative',
    height: 174,
    padding: 6,
    backgroundColor: colors.surfacePure,
  },
  asymRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  asymCol: {
    flex: 1,
    gap: 4,
  },
  gridWrap: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  slot: {
    backgroundColor: colors.bgSurface,
    borderRadius: 10,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slotTall: {
    flex: 1.05,
    height: '100%',
  },
  slotFlex: {
    flex: 1,
    backgroundColor: colors.bgSurface,
    borderRadius: 10,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slotSingle: {
    width: '100%',
    height: '100%',
  },
  slotHalf: {
    width: '48.2%',
    height: '100%',
  },
  slotQuarter: {
    width: '48.2%',
    height: '48.2%',
  },
  cutoutImg: {
    width: '100%',
    height: '100%',
  },
  styleTag: {
    position: 'absolute',
    top: 11,
    left: 11,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.65)',
  },
  styleTagText: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 0.9,
    color: colors.textPrimary,
  },
  footer: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 6,
  },
  title: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  tryBtn: {
    backgroundColor: colors.bgSurface,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
  },
  tryBtnPressed: {
    backgroundColor: colors.accentSoft,
  },
  tryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textPrimary,
  },
  iconPair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  miniIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniIconSaved: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
});
