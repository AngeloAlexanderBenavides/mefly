import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';
import type { MagazineTemplate } from './magazineTypes';

const TEMPLATE_OPTIONS: ReadonlyArray<{ key: MagazineTemplate; label: string }> = [
  { key: 'catalog', label: '1. Portada' },
  { key: 'editorial', label: '2. Lateral' },
  { key: 'studio', label: '3. Estudio' },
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
    <View style={styles.row}>
      <View style={styles.tabs}>
        {TEMPLATE_OPTIONS.map((opt) => {
          const active = template === opt.key;
          return (
            <Pressable
              key={opt.key}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => onSelectTemplate(opt.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={({ pressed }) => [styles.photoBtn, pressed && styles.pressed]}
        onPress={onPickPhoto}
        accessibilityRole="button"
        accessibilityLabel="Subir mi foto"
      >
        <Ionicons name="camera-outline" size={13} color={colors.textPrimary} />
        <Text style={styles.photoBtnText}>Mi foto</Text>
      </Pressable>

      {hasCustomPhoto && onResetPhoto && (
        <Pressable
          style={({ pressed }) => [styles.resetBtn, pressed && styles.pressed]}
          onPress={onResetPhoto}
          accessibilityRole="button"
          accessibilityLabel="Quitar foto personalizada"
          hitSlop={4}
        >
          <Ionicons name="close" size={13} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tabs: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  tabText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.surfacePure,
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
    backgroundColor: colors.accentSoft,
  },
  photoBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textPrimary,
  },
  resetBtn: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
