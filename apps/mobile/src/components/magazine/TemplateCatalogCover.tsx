import React from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LOGO_CLEAN, resolveAvatarLook } from '../../lib/fashionAssets';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateCatalogCover({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);
  const bgSource = photoUri ? { uri: photoUri } : resolveAvatarLook(look.styleLabel);
  const totalLabel = `${look.items.length} ${look.items.length === 1 ? 'prenda' : 'prendas'}`;

  return (
    <View style={styles.root}>
      <Image source={bgSource} style={styles.bgPhoto} resizeMode="cover" />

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

const cutoutShadow =
  Platform.OS === 'web'
    ? ({ filter: 'drop-shadow(0 8px 10px rgba(24, 24, 26, 0.22))' } as object)
    : {
        shadowColor: '#18181A',
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 6 },
      };

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#D7CFC4',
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
  bottomSection: {
    gap: 6,
  },
  kickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  kickerTitle: {
    fontFamily: fonts.editorialItalic,
    fontSize: 18,
    color: colors.textPrimary,
  },
  kickerCount: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 1.1,
    color: colors.accentPrimaryHover,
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
