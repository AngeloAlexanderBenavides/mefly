import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../../theme/tokens';
import type { MagazineTemplate } from './magazineTypes';
import { MiniLayoutGlyph } from './MiniLayoutGlyph';

const TEMPLATE_OPTIONS: ReadonlyArray<{ key: MagazineTemplate; label: string }> = [
  { key: 'catalog', label: 'Portada' },
  { key: 'ticket', label: 'Pase' },
  { key: 'noir', label: 'Noir' },
  { key: 'palette', label: 'Paleta' },
  { key: 'aura', label: 'Aura' },
  { key: 'sport', label: 'Active' },
  { key: 'gala', label: 'Gala' },
  { key: 'sunlit', label: 'Solar' },
  { key: 'split', label: 'Dúo' },
  { key: 'strip', label: 'Film' },
  { key: 'editorial', label: 'Lateral' },
  { key: 'studio', label: 'Estudio' },
  { key: 'polaroid', label: 'Polaroid' },
  { key: 'minimal', label: 'Vogue' },
  { key: 'atelier', label: 'Atelier' },
  { key: 'scrapbook', label: 'Diario' },
];

interface MagazineTemplatePickerProps {
  template: MagazineTemplate;
  onSelectTemplate: (tpl: MagazineTemplate) => void;
  hasCustomPhoto: boolean;
  onPickPhoto: () => void;
  onResetPhoto?: () => void;
}

export function MagazineTemplatePicker({
  template,
  onSelectTemplate,
  hasCustomPhoto,
  onPickPhoto,
  onResetPhoto,
}: MagazineTemplatePickerProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.strip}
    >
      <View style={styles.photoWrap}>
        <Pressable
          style={({ pressed }) => [
            styles.tile,
            styles.photoTile,
            hasCustomPhoto && styles.photoTileActive,
            pressed && styles.pressed,
          ]}
          onPress={onPickPhoto}
          accessibilityRole="button"
          accessibilityLabel="Subir mi foto"
        >
          <Ionicons
            name="camera-outline"
            size={20}
            color={hasCustomPhoto ? colors.accentPrimaryHover : colors.textPrimary}
          />
          <Text style={styles.photoTileSub}>
            {hasCustomPhoto ? 'Cambiar' : 'Selfie'}
          </Text>
        </Pressable>
        {hasCustomPhoto && onResetPhoto && (
          <Pressable
            style={styles.resetBadge}
            onPress={onResetPhoto}
            hitSlop={6}
            accessibilityLabel="Quitar foto personalizada"
          >
            <Ionicons name="close" size={10} color="#FFFFFF" />
          </Pressable>
        )}
        <Text style={styles.tileLabel}>Mi foto</Text>
      </View>

      {TEMPLATE_OPTIONS.map((opt) => {
        const active = template === opt.key;
        return (
          <Pressable
            key={opt.key}
            style={({ pressed }) => [styles.itemWrap, pressed && styles.pressed]}
            onPress={() => onSelectTemplate(opt.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <View style={[styles.tile, active && styles.tileActive]}>
              <MiniLayoutGlyph template={opt.key} />
            </View>
            <Text style={[styles.tileLabel, active && styles.tileLabelActive]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 2,
    paddingTop: 2,
    paddingBottom: 2,
  },
  photoWrap: { alignItems: 'center', position: 'relative' },
  itemWrap: { alignItems: 'center' },
  tile: {
    width: 54,
    height: 66,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    padding: 3,
    overflow: 'hidden',
  },
  tileActive: {
    borderColor: colors.accentPrimary,
    backgroundColor: colors.accentSoft,
    shadowColor: '#C98A7E',
    shadowOpacity: 0.28,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  photoTile: {
    borderStyle: 'dashed',
    borderColor: colors.accentPrimary,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  photoTileActive: { borderStyle: 'solid', backgroundColor: '#F3E1DC' },
  photoTileSub: { fontFamily: fonts.uiSemiBold, fontSize: 9, color: colors.textPrimary },
  resetBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  tileLabel: { marginTop: 4, fontFamily: fonts.uiMedium, fontSize: 10, color: colors.textSecondary },
  tileLabelActive: { fontFamily: fonts.uiBold, color: colors.textPrimary },
  pressed: { opacity: 0.78, transform: [{ scale: 0.96 }] },
});
