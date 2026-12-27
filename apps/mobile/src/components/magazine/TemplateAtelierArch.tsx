import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateAtelierArch({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);
  const swatches = pieces.map((g) => g.colorHex || '#D8CCBC');

  return (
    <View style={styles.root}>
      <Text style={styles.overline}>ATELIER · ME FLY</Text>

      {/* Tall arched boutique frame */}
      <View style={styles.archFrame}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
        ) : pieces.length === 0 ? (
          <Text style={styles.emptyText}>Sube tu ropa</Text>
        ) : (
          <View style={styles.archGrid}>
            {pieces.map((g, i) => (
              <View
                key={g.id}
                style={[
                  styles.archCell,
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

      {/* Editorial footer with swatches */}
      <View style={styles.footer}>
        <Text style={styles.styleTitle} numberOfLines={1}>
          {look.styleLabel}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {`${look.dateLabel} · ${look.cityName} · ${look.tempC}°C`}
        </Text>
        {swatches.length > 0 && (
          <View style={styles.swatchRow}>
            {swatches.map((hex, i) => (
              <View
                key={`${hex}-${i}`}
                style={[styles.swatch, { backgroundColor: hex }]}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EDE6DA',
    paddingHorizontal: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 2.2,
    color: colors.accentPrimaryHover,
  },
  archFrame: {
    flex: 1,
    width: '100%',
    marginVertical: 12,
    backgroundColor: '#FAF8F5',
    borderTopLeftRadius: 130,
    borderTopRightRadius: 130,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(184, 166, 146, 0.7)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  archGrid: {
    flex: 1,
    width: '100%',
    paddingTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignContent: 'center',
    justifyContent: 'center',
  },
  archCell: {
    width: '46%',
    aspectRatio: 0.9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSingle: {
    width: '82%',
    aspectRatio: 0.85,
  },
  cellWide: {
    width: '92%',
    aspectRatio: 1.9,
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
  footer: {
    alignItems: 'center',
    gap: 3,
  },
  styleTitle: {
    fontFamily: fonts.editorialItalic,
    fontSize: 22,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.uiMedium,
    fontSize: 10.5,
    color: colors.textSecondary,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  swatch: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(24, 24, 26, 0.14)',
  },
});
