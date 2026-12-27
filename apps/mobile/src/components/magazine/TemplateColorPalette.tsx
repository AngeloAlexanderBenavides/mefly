import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

const FALLBACK_SWATCHES = [
  { name: 'Marfil', hex: '#FAF8F5' },
  { name: 'Arena', hex: '#D8CCBC' },
  { name: 'Terracota', hex: '#C98A7E' },
];

export function TemplateColorPalette({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);
  const swatches =
    pieces.length > 0
      ? pieces.map((g) => ({
          name: g.color || g.name,
          hex: g.colorHex || '#D8CCBC',
        }))
      : FALLBACK_SWATCHES;

  return (
    <View style={styles.root}>
      {/* Top 66% crisp gallery */}
      <View style={styles.gallery}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
        ) : pieces.length === 0 ? (
          <Text style={styles.emptyText}>Sube tu ropa</Text>
        ) : (
          <View style={styles.grid}>
            {pieces.map((g, i) => (
              <View
                key={g.id}
                style={[
                  styles.cell,
                  pieces.length === 1 && styles.cellSingle,
                  pieces.length === 3 && i === 2 && styles.cellWide,
                ]}
              >
                <Image
                  source={resolveGarmentCutout(g)}
                  style={styles.cutout}
                  resizeMode="contain"
                />
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Bottom 34% Pantone-inspired color story */}
      <View style={styles.storyWrap}>
        <View style={styles.storyHead}>
          <Text style={styles.overline}>ME FLY COLOR STORY</Text>
          <Text style={styles.meta}>{`${look.styleLabel} · ${look.tempC}°C`}</Text>
        </View>

        <View style={styles.swatchBar}>
          {swatches.map((sw, idx) => (
            <View key={`${sw.hex}-${idx}`} style={styles.swatchCol}>
              <View
                style={[
                  styles.swatchBlock,
                  { backgroundColor: sw.hex },
                ]}
              />
              <Text style={styles.swatchName} numberOfLines={1}>
                {sw.name}
              </Text>
              <Text style={styles.swatchHex}>{sw.hex.toUpperCase()}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  gallery: {
    height: '66%',
    backgroundColor: '#FAF8F5',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  grid: {
    flex: 1,
    width: '100%',
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignContent: 'center',
    justifyContent: 'center',
  },
  cell: {
    width: '47%',
    aspectRatio: 0.96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSingle: {
    width: '80%',
    aspectRatio: 0.9,
  },
  cellWide: {
    width: '96%',
    aspectRatio: 2.0,
  },
  cutout: {
    width: '100%',
    height: '100%',
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 15,
    color: colors.textSecondary,
  },
  storyWrap: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 204, 188, 0.7)',
    justifyContent: 'space-between',
  },
  storyHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 1.6,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.uiMedium,
    fontSize: 9.5,
    color: colors.textSecondary,
  },
  swatchBar: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  swatchCol: {
    flex: 1,
    gap: 3,
  },
  swatchBlock: {
    flex: 1,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(24, 24, 26, 0.1)',
  },
  swatchName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 8.5,
    color: colors.textPrimary,
  },
  swatchHex: {
    fontFamily: fonts.ui,
    fontSize: 7.5,
    color: colors.textSecondary,
  },
});
