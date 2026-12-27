import React from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { LOGO_CLEAN } from '../../lib/fashionAssets';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplatePolaroidGrid({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);
  const swatches = pieces.map((g) => g.colorHex || '#D8CCBC');

  return (
    <View style={styles.root}>
      <View style={styles.polaroid}>
        <View style={styles.photoArea}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
          ) : pieces.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>Sube tu ropa</Text>
            </View>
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

        <View style={styles.captionBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.captionDate} numberOfLines={1}>
              {`${look.dateLabel} · ${look.cityName}`}
            </Text>
            <Text style={styles.captionStyle} numberOfLines={1}>
              {`${look.styleLabel} · ${look.tempC}°C`}
            </Text>
          </View>

          <View style={styles.swatchRow}>
            {swatches.slice(0, 4).map((hex, i) => (
              <View key={`${hex}-${i}`} style={[styles.swatch, { backgroundColor: hex }]} />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
        <Text style={styles.issueText}>{`N.º ${String(look.issueNumber).padStart(2, '0')}`}</Text>
      </View>
    </View>
  );
}

const cutoutShadow =
  Platform.OS === 'web'
    ? ({ filter: 'drop-shadow(0 6px 10px rgba(24, 24, 26, 0.16))' } as object)
    : {
        shadowColor: '#18181A',
        shadowOpacity: 0.16,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 4 },
      };

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EFE9E0',
    padding: 16,
    justifyContent: 'space-between',
  },
  polaroid: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    padding: 12,
    paddingBottom: 14,
    shadowColor: '#18181A',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  photoArea: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    borderRadius: 3,
    overflow: 'hidden',
    padding: 8,
    justifyContent: 'center',
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignContent: 'center',
    justifyContent: 'center',
  },
  cell: {
    width: '47%',
    aspectRatio: 0.88,
    alignItems: 'center',
    justifyContent: 'center',
    ...cutoutShadow,
  },
  cellSingle: {
    width: '85%',
    aspectRatio: 0.82,
  },
  cellWide: {
    width: '96%',
    aspectRatio: 1.9,
  },
  cutout: {
    width: '100%',
    height: '100%',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 16,
    color: colors.textSecondary,
  },
  captionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 12,
  },
  captionDate: {
    fontFamily: fonts.editorialItalic,
    fontSize: 17,
    color: colors.textPrimary,
  },
  captionStyle: {
    fontFamily: fonts.uiMedium,
    fontSize: 10.5,
    color: colors.textSecondary,
    marginTop: 1,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  swatch: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(24, 24, 26, 0.14)',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 2,
  },
  logo: {
    width: 58,
    height: 22,
  },
  issueText: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.4,
    color: colors.textSecondary,
  },
});
