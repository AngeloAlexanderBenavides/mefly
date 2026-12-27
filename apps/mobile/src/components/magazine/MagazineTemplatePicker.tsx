import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../../theme/tokens';
import type { MagazineTemplate } from './magazineTypes';

const TEMPLATE_OPTIONS: ReadonlyArray<{ key: MagazineTemplate; label: string }> = [
  { key: 'catalog', label: 'Portada' },
  { key: 'editorial', label: 'Lateral' },
  { key: 'studio', label: 'Estudio' },
  { key: 'polaroid', label: 'Polaroid' },
  { key: 'minimal', label: 'Vogue' },
];

function MiniLayoutGlyph({ template }: { template: MagazineTemplate }) {
  if (template === 'catalog') {
    return (
      <View style={mini.canvas}>
        <View style={mini.headLine} />
        <View style={mini.grid2}>
          <View style={mini.box} />
          <View style={mini.box} />
          <View style={mini.box} />
          <View style={mini.box} />
        </View>
        <View style={mini.footLine} />
      </View>
    );
  }
  if (template === 'editorial') {
    return (
      <View style={[mini.canvas, mini.row]}>
        <View style={mini.sideCard} />
        <View style={mini.sideCol}>
          <View style={mini.sidePiece} />
          <View style={mini.sidePiece} />
          <View style={mini.sidePiece} />
        </View>
      </View>
    );
  }
  if (template === 'studio') {
    return (
      <View style={[mini.canvas, { alignItems: 'center', justifyContent: 'space-between' }]}>
        <View style={mini.headLine} />
        <View style={mini.studioFrame} />
        <View style={[mini.row, { width: '100%', gap: 2 }]}>
          <View style={mini.tinyDot} />
          <View style={mini.tinyDot} />
          <View style={mini.tinyDot} />
        </View>
      </View>
    );
  }
  if (template === 'polaroid') {
    return (
      <View style={[mini.canvas, { backgroundColor: '#EAE3D8', padding: 4 }]}>
        <View style={mini.polaroidCard}>
          <View style={mini.polaroidInner} />
          <View style={mini.polaroidBar} />
        </View>
      </View>
    );
  }
  return (
    <View style={[mini.canvas, { padding: 0, overflow: 'hidden' }]}>
      <View style={mini.darkHead} />
      <View style={mini.vogueMid}>
        <View style={mini.box} />
        <View style={mini.box} />
      </View>
      <View style={mini.vogueFoot} />
    </View>
  );
}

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
      {/* Tactile "Mi foto" card */}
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

      {/* 5 Editorial Mini-Thumbnail Previews */}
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
  photoWrap: {
    alignItems: 'center',
    position: 'relative',
  },
  itemWrap: {
    alignItems: 'center',
  },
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
  photoTileActive: {
    borderStyle: 'solid',
    backgroundColor: '#F3E1DC',
  },
  photoTileSub: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9,
    color: colors.textPrimary,
  },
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
  tileLabel: {
    marginTop: 4,
    fontFamily: fonts.uiMedium,
    fontSize: 10,
    color: colors.textSecondary,
  },
  tileLabelActive: {
    fontFamily: fonts.uiBold,
    color: colors.textPrimary,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
});

const mini = StyleSheet.create({
  canvas: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: '#F5EFE6',
    padding: 4,
    gap: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  headLine: {
    width: '68%',
    height: 4,
    borderRadius: 2,
    backgroundColor: '#18181A',
    alignSelf: 'center',
    opacity: 0.75,
  },
  grid2: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    alignContent: 'center',
    justifyContent: 'center',
  },
  box: {
    width: '45%',
    height: '44%',
    borderRadius: 2,
    backgroundColor: '#D8CCBC',
  },
  footLine: {
    width: '86%',
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C98A7E',
    alignSelf: 'center',
    opacity: 0.7,
  },
  sideCard: {
    width: '54%',
    height: '78%',
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D8CCBC',
    alignSelf: 'flex-end',
  },
  sideCol: {
    flex: 1,
    height: '86%',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  sidePiece: {
    width: '100%',
    height: '28%',
    borderRadius: 2,
    backgroundColor: '#C98A7E',
    opacity: 0.7,
  },
  studioFrame: {
    width: '74%',
    height: '58%',
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D8CCBC',
  },
  tinyDot: {
    flex: 1,
    height: 5,
    borderRadius: 2,
    backgroundColor: '#D8CCBC',
  },
  polaroidCard: {
    flex: 1,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    padding: 3,
    gap: 3,
  },
  polaroidInner: {
    flex: 1,
    borderRadius: 1,
    backgroundColor: '#D8CCBC',
  },
  polaroidBar: {
    width: '72%',
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#C98A7E',
    opacity: 0.8,
  },
  darkHead: {
    height: 9,
    backgroundColor: '#18181A',
  },
  vogueMid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    padding: 3,
    alignContent: 'center',
    justifyContent: 'center',
  },
  vogueFoot: {
    height: 8,
    backgroundColor: '#FAF8F5',
    borderTopWidth: 1,
    borderTopColor: '#18181A',
  },
});
