import React, { useMemo } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { resolveGarmentLayer } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Garment } from '../../types/models';

interface GarmentQuickSheetProps {
  garment: Garment | null;
  allGarments: Garment[];
  isEquipped: boolean;
  onClose: () => void;
  onEquip: (garmentId: string) => void;
  onToggleFavorite: (garmentId: string) => void;
  onDelete: (garmentId: string) => void;
}

export function GarmentQuickSheet({
  garment,
  allGarments,
  isEquipped,
  onClose,
  onEquip,
  onToggleFavorite,
  onDelete,
}: GarmentQuickSheetProps) {
  const insets = useSafeAreaInsets();

  const comboCount = useMemo(() => {
    if (!garment) return 0;
    const tags = new Set(garment.styleTags);
    return allGarments.filter((other) => {
      if (other.id === garment.id) return false;
      if (other.slot === garment.slot) return false;
      if (garment.slot === 'dress' && (other.slot === 'torso' || other.slot === 'legs')) return false;
      if (other.slot === 'dress' && (garment.slot === 'torso' || garment.slot === 'legs')) return false;
      return tags.size === 0 || other.styleTags.some((t) => tags.has(t));
    }).length;
  }, [garment, allGarments]);

  const webBackdropStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        } as unknown as ViewStyle)
      : undefined;

  if (!garment) return null;

  const source = garment.imageUrl
    ? { uri: garment.imageUrl }
    : resolveGarmentLayer(garment.svgKey);
  const isFav = Boolean(garment.isFavorite);
  const usesLabel = `${garment.wearCount} ${garment.wearCount === 1 ? 'uso' : 'usos'}`;

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={[styles.backdrop, webBackdropStyle]}
          onPress={onClose}
          accessibilityLabel="Cerrar ficha"
        />

        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(24, insets.bottom + 14) },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.topRow}>
            <View style={styles.preview}>
              <Image source={source} style={styles.previewImage} resizeMode="contain" />
            </View>

            <View style={styles.infoCol}>
              <Text style={styles.title} numberOfLines={2}>
                {garment.name}
              </Text>
              <Text style={styles.meta}>
                {garment.color} · {usesLabel}
                {isEquipped ? ' · Puesta hoy' : ''}
              </Text>
              <View style={styles.comboPill}>
                <Text style={styles.comboText}>
                  Combina con {comboCount} {comboCount === 1 ? 'prenda tuya' : 'prendas tuyas'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
              onPress={() => onEquip(garment.id)}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>✨ Armar look con esta prenda</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.secondaryBtn,
                isFav && styles.secondaryBtnActive,
                pressed && styles.btnPressed,
              ]}
              onPress={() => onToggleFavorite(garment.id)}
              accessibilityRole="button"
              accessibilityLabel={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            >
              <Text style={[styles.favSymbol, isFav && styles.favSymbolActive]}>
                {isFav ? '♥' : '♡'}
              </Text>
            </Pressable>
          </View>

          {garment.source === 'photo' && (
            <Pressable
              style={({ pressed }) => [styles.deleteBtn, pressed && styles.btnPressed]}
              onPress={() => onDelete(garment.id)}
              accessibilityRole="button"
            >
              <Ionicons name="trash-outline" size={15} color={colors.error} />
              <Text style={styles.deleteText}>Eliminar prenda de mi armario</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.35)',
  },
  sheet: {
    backgroundColor: colors.bgCanvas,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 12,
    paddingHorizontal: 20,
    shadowColor: '#18181A',
    shadowOpacity: 0.14,
    shadowRadius: 36,
    shadowOffset: { width: 0, height: -12 },
    elevation: 18,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.borderSubtle,
    alignSelf: 'center',
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  preview: {
    width: 84,
    height: 84,
    borderRadius: 16,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  infoCol: {
    flex: 1,
    alignItems: 'flex-start',
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 22,
    lineHeight: 26,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 3,
  },
  comboPill: {
    marginTop: 7,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
  },
  comboText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    borderRadius: radii.pill,
    paddingVertical: 13,
    paddingHorizontal: 16,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.surfacePure,
  },
  secondaryBtn: {
    width: 48,
    height: 46,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  favSymbol: {
    fontSize: 18,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  favSymbolActive: {
    color: colors.error,
  },
  btnPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  deleteBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.errorSoft,
  },
  deleteText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.error,
  },
});
