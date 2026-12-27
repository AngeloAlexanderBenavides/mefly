import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

/** Refined "Dúo": clean horizontal split — 62% airy ivory gallery over 38% warm terracotta spread. */
export function TemplateSplitEditorial({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      {/* Top 62% airy gallery */}
      <View style={styles.topGallery}>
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
        <View style={styles.topTag}>
          <Text style={styles.topTagText}>ME FLY</Text>
        </View>
      </View>

      {/* Bottom 38% warm terracotta editorial spread */}
      <View style={styles.bottomSpread}>
        <View style={styles.spreadTop}>
          <Text style={styles.issueBig}>{String(look.issueNumber).padStart(2, '0')}</Text>
          <View style={styles.divider} />
          <View style={styles.titleBlock}>
            <Text style={styles.kicker}>EDICIÓN DEL DÍA</Text>
            <Text style={styles.styleTitle} numberOfLines={2}>
              {look.styleLabel}
            </Text>
          </View>
        </View>

        <View style={styles.spreadFooter}>
          <View style={styles.creditsWrap}>
            {pieces.slice(0, 3).map((g, i) => (
              <Text key={g.id} style={styles.creditItem} numberOfLines={1}>
                {`0${i + 1} ${g.name}`}
              </Text>
            ))}
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaValue}>{`${look.tempC}°C`}</Text>
            <Text style={styles.metaCity} numberOfLines={1}>
              {look.cityName}
            </Text>
            <Text style={styles.metaDate}>{look.dateLabel}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  topGallery: {
    height: '62%',
    backgroundColor: '#FAF8F5',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  topTag: {
    position: 'absolute',
    top: 12,
    left: 14,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(250, 248, 245, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.7)',
  },
  topTagText: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 2,
    color: colors.textPrimary,
  },
  grid: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 14,
    paddingTop: 28,
    paddingBottom: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignContent: 'center',
    justifyContent: 'center',
  },
  cell: {
    width: '47%',
    aspectRatio: 1.0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSingle: {
    width: '78%',
    aspectRatio: 0.9,
  },
  cellWide: {
    width: '96%',
    aspectRatio: 2.05,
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
  bottomSpread: {
    flex: 1,
    backgroundColor: '#B87B6F',
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  spreadTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  issueBig: {
    fontFamily: fonts.editorial,
    fontSize: 44,
    lineHeight: 46,
    color: '#FFFFFF',
  },
  divider: {
    width: 1,
    height: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  titleBlock: {
    flex: 1,
  },
  kicker: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 1.6,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  styleTitle: {
    fontFamily: fonts.editorialItalic,
    fontSize: 21,
    lineHeight: 24,
    color: '#FFFFFF',
    marginTop: 2,
  },
  spreadFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.28)',
    paddingTop: 9,
  },
  creditsWrap: {
    flex: 1,
    gap: 2,
  },
  creditItem: {
    fontFamily: fonts.uiMedium,
    fontSize: 9.5,
    color: 'rgba(255, 255, 255, 0.92)',
  },
  metaCol: {
    alignItems: 'flex-end',
  },
  metaValue: {
    fontFamily: fonts.editorial,
    fontSize: 18,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  metaCity: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: 'rgba(255, 255, 255, 0.86)',
  },
  metaDate: {
    fontFamily: fonts.ui,
    fontSize: 8.5,
    color: 'rgba(255, 255, 255, 0.75)',
  },
});
