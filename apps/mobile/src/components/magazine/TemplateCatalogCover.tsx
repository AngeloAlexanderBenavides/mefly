import React from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LOGO_CLEAN } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateCatalogCover({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);
  const totalLabel = `${look.items.length} ${look.items.length === 1 ? 'prenda' : 'prendas'}`;

  // When user provides their own selfie/photo, render full-bleed editorial cover with their photo
  if (photoUri) {
    return (
      <View style={styles.root}>
        <Image source={{ uri: photoUri }} style={styles.bgPhoto} resizeMode="cover" />

        <View style={styles.scrimTop} pointerEvents="none">
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="magCatTop" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#FAF8F5" stopOpacity="0.92" />
                <Stop offset="55%" stopColor="#FAF8F5" stopOpacity="0.48" />
                <Stop offset="100%" stopColor="#FAF8F5" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#magCatTop)" />
          </Svg>
        </View>

        <View style={styles.scrimBottom} pointerEvents="none">
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="magCatBot" x1="0" y1="1" x2="0" y2="0">
                <Stop offset="0%" stopColor="#F6F1EA" stopOpacity="0.97" />
                <Stop offset="56%" stopColor="#F6F1EA" stopOpacity="0.86" />
                <Stop offset="100%" stopColor="#F6F1EA" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#magCatBot)" />
          </Svg>
        </View>

        <View style={styles.content}>
          <View style={styles.masthead}>
            <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
            <Text style={styles.mastheadSub} numberOfLines={1}>
              {`CATÁLOGO DE LOOK · ${look.styleLabel.toUpperCase()}`}
            </Text>
            <View style={styles.metaBar}>
              <Text style={styles.metaText}>{`EDICIÓN ${look.dateLabel.toUpperCase()}`}</Text>
              <Text style={styles.metaText}>{`${look.tempC}°C · ${look.cityName.toUpperCase()}`}</Text>
              <Text style={styles.metaText}>{`OOTD Nº ${look.issueNumber}`}</Text>
            </View>
          </View>

          <View style={styles.bottomSection}>
            <View style={styles.kickerRow}>
              <Text style={styles.kickerTitle}>Piezas de esta edición</Text>
              <Text style={styles.kickerCount}>{totalLabel.toUpperCase()}</Text>
            </View>

            <View style={styles.cutoutsRow}>
              {pieces.map((g, idx) => (
                <View key={g.id} style={styles.cutoutItem}>
                  <View style={styles.cutoutImgWrap}>
                    <Image
                      source={resolveGarmentCutout(g)}
                      style={styles.cutoutImg}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.cutoutNum}>{`0${idx + 1}`}</Text>
                  <Text style={styles.cutoutName} numberOfLines={1}>
                    {g.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  }

  // Default: Editorial Flat-Lay Magazine Cover using ONLY real garments (zero mocked model photo)
  return (
    <View style={[styles.root, styles.flatlayRoot]}>
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="magFlatBg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FAF8F5" />
              <Stop offset="55%" stopColor="#F5EFE6" />
              <Stop offset="100%" stopColor="#EDE4D7" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#magFlatBg)" />
        </Svg>
      </View>

      <View style={styles.content}>
        <View style={styles.masthead}>
          <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
          <Text style={styles.mastheadSub} numberOfLines={1}>
            {`CATÁLOGO DE LOOK · ${look.styleLabel.toUpperCase()}`}
          </Text>
          <View style={styles.metaBar}>
            <Text style={styles.metaText}>{`EDICIÓN ${look.dateLabel.toUpperCase()}`}</Text>
            <Text style={styles.metaText}>{`${look.tempC}°C · ${look.cityName.toUpperCase()}`}</Text>
            <Text style={styles.metaText}>{`OOTD Nº ${look.issueNumber}`}</Text>
          </View>
        </View>

        <View style={styles.heroGridWrap}>
          {pieces.length === 0 ? (
            <View style={styles.emptyFlatlay}>
              <Text style={styles.emptyFlatlayTitle}>Sube tu ropa para verla aquí</Text>
              <Text style={styles.emptyFlatlaySub}>
                Tus prendas recortadas aparecerán como portada de revista.
              </Text>
            </View>
          ) : (
            <View style={styles.heroGrid}>
              {pieces.map((g, idx) => (
                <View
                  key={g.id}
                  style={[
                    styles.heroTile,
                    pieces.length === 1 && styles.heroTileSingle,
                    pieces.length === 3 && idx === 2 && styles.heroTileWide,
                  ]}
                >
                  <View style={styles.heroTileImgWrap}>
                    <Image
                      source={resolveGarmentCutout(g)}
                      style={styles.heroTileImg}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.heroTileNum}>{`0${idx + 1}`}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.kickerRow}>
            <Text style={styles.kickerTitle}>Piezas de esta edición</Text>
            <Text style={styles.kickerCount}>{totalLabel.toUpperCase()}</Text>
          </View>
          <View style={styles.legendWrap}>
            {pieces.map((g, idx) => (
              <View key={g.id} style={styles.legendPill}>
                <Text style={styles.legendNum}>{`0${idx + 1}`}</Text>
                <Text style={styles.legendName} numberOfLines={1}>
                  {g.name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const cutoutShadow =
  Platform.OS === 'web'
    ? ({ filter: 'drop-shadow(0 10px 12px rgba(24, 24, 26, 0.18))' } as object)
    : {
        shadowColor: '#18181A',
        shadowOpacity: 0.18,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 6 },
      };

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#D7CFC4',
  },
  flatlayRoot: {
    backgroundColor: '#F5EFE6',
  },
  bgPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  scrimTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '33%',
  },
  scrimBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '42%',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
  },
  masthead: {
    alignItems: 'center',
  },
  logo: {
    width: 96,
    height: 36,
  },
  mastheadSub: {
    marginTop: 3,
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: colors.textPrimary,
  },
  metaBar: {
    marginTop: 5,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(24, 24, 26, 0.18)',
    paddingTop: 5,
  },
  metaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 7.5,
    letterSpacing: 0.9,
    color: colors.textSecondary,
  },
  heroGridWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  heroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  heroTile: {
    width: '47.5%',
    aspectRatio: 0.96,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.85)',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroTileSingle: {
    width: '78%',
    aspectRatio: 0.88,
  },
  heroTileWide: {
    width: '97%',
    aspectRatio: 2.15,
  },
  heroTileImgWrap: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    ...cutoutShadow,
  },
  heroTileImg: {
    width: '100%',
    height: '100%',
  },
  heroTileNum: {
    position: 'absolute',
    top: 7,
    left: 8,
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    color: colors.accentPrimaryHover,
  },
  emptyFlatlay: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    paddingHorizontal: 20,
    paddingVertical: 32,
    alignItems: 'center',
    gap: 6,
  },
  emptyFlatlayTitle: {
    fontFamily: fonts.editorial,
    fontSize: 18,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyFlatlaySub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  bottomSection: {
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(24, 24, 26, 0.1)',
    paddingTop: 7,
  },
  kickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  kickerTitle: {
    fontFamily: fonts.editorialItalic,
    fontSize: 17,
    color: colors.textPrimary,
  },
  kickerCount: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 1.1,
    color: colors.accentPrimaryHover,
  },
  legendWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.8)',
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: '48%',
  },
  legendNum: {
    fontFamily: fonts.uiBold,
    fontSize: 7.5,
    color: colors.accentPrimaryHover,
  },
  legendName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 8.5,
    color: colors.textPrimary,
  },
  cutoutsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    paddingTop: 2,
  },
  cutoutItem: {
    flex: 1,
    alignItems: 'center',
  },
  cutoutImgWrap: {
    width: '100%',
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    ...cutoutShadow,
  },
  cutoutImg: {
    width: '100%',
    height: '100%',
  },
  cutoutNum: {
    fontFamily: fonts.uiBold,
    fontSize: 7.5,
    color: colors.accentPrimaryHover,
    marginTop: 3,
  },
  cutoutName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 8,
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 10,
  },
});
