import React from 'react';
import { Image, Platform, StyleSheet, Text, TextStyle, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { IS_WEB, webBackdropBlur } from '../../lib/platform';
import { colors, fonts, radii } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

const WEB_NOWRAP: TextStyle | undefined = IS_WEB
  ? ({ whiteSpace: 'nowrap' } as unknown as TextStyle)
  : undefined;

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateEditorialSide({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);
  const totalLabel = `${look.items.length} ${look.items.length === 1 ? 'prenda' : 'prendas'}`;

  const webGlass = webBackdropBlur(12);

  return (
    <View style={[styles.root, !photoUri && styles.parchmentRoot]}>
      {photoUri ? (
        <>
          <Image source={{ uri: photoUri }} style={styles.bgPhoto} resizeMode="cover" />
          <View style={styles.scrimTop} pointerEvents="none">
            <Svg width="100%" height="100%" preserveAspectRatio="none">
              <Defs>
                <LinearGradient id="magEdTop" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#18181A" stopOpacity="0.28" />
                  <Stop offset="100%" stopColor="#18181A" stopOpacity="0" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#magEdTop)" />
            </Svg>
          </View>
        </>
      ) : (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="magEdParchment" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#EFE8DC" />
                <Stop offset="100%" stopColor="#E4DACB" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#magEdParchment)" />
          </Svg>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.topPills}>
          <View style={[styles.issuePill, webGlass]}>
            <Text style={[styles.issueText, WEB_NOWRAP]} numberOfLines={1}>
              {`${look.dateLabel} · ${look.tempC}°C`}
            </Text>
          </View>
          <View style={[styles.issuePill, webGlass]}>
            <Text style={[styles.issueText, WEB_NOWRAP]} numberOfLines={1}>
              {`OOTD #${look.issueNumber}`}
            </Text>
          </View>
        </View>

        <View style={styles.bodyRow}>
          <View style={[styles.editorialCol, webGlass]}>
            <Text style={styles.edLabel}>ESTILO</Text>
            <Text style={styles.edVal} numberOfLines={2}>
              {look.styleLabel}
            </Text>

            <Text style={[styles.edLabel, { marginTop: 8 }]}>COMPOSICIÓN</Text>
            <Text style={styles.edVal}>{totalLabel}</Text>

            <View style={styles.edList}>
              {pieces.length === 0 ? (
                <Text style={styles.edListItem}>Sube tu ropa para ver tus piezas aquí</Text>
              ) : (
                pieces.map((g, i) => (
                  <Text key={g.id} style={styles.edListItem} numberOfLines={1}>
                    <Text style={styles.edListNum}>{`0${i + 1} `}</Text>
                    {g.name}
                  </Text>
                ))
              )}
            </View>

            <Text style={styles.edBrand}>me Fly · revista diaria</Text>
          </View>

          <View style={[styles.verticalCutouts, !photoUri && styles.verticalCutoutsLarge]}>
            {pieces.map((g) => (
              <View
                key={g.id}
                style={[styles.vCutout, !photoUri && styles.vCutoutLarge]}
              >
                <Image
                  source={resolveGarmentCutout(g)}
                  style={styles.vImg}
                  resizeMode="contain"
                />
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
    ? ({ filter: 'drop-shadow(0 8px 12px rgba(24, 24, 26, 0.22))' } as object)
    : {
        shadowColor: '#000000',
        shadowOpacity: 0.22,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 6 },
      };

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#C4B6A4',
  },
  parchmentRoot: {
    backgroundColor: '#EFE8DC',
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
    height: '22%',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 14,
  },
  topPills: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  issuePill: {
    flexShrink: 0,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(250, 248, 245, 0.9)',
  },
  issueText: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textPrimary,
  },
  bodyRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 10,
    paddingTop: 12,
  },
  editorialCol: {
    width: '54%',
    backgroundColor: 'rgba(250, 248, 245, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.85)',
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingTop: 12,
    paddingBottom: 11,
    shadowColor: '#18181A',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  edLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 8,
    letterSpacing: 1.4,
    color: colors.textSecondary,
  },
  edVal: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    lineHeight: 23,
    color: colors.textPrimary,
  },
  edList: {
    marginTop: 8,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    gap: 2,
  },
  edListItem: {
    fontFamily: fonts.ui,
    fontSize: 9.5,
    lineHeight: 13,
    color: colors.textSecondary,
  },
  edListNum: {
    fontFamily: fonts.uiBold,
    color: colors.textPrimary,
  },
  edBrand: {
    marginTop: 9,
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  verticalCutouts: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    width: 60,
  },
  verticalCutoutsLarge: {
    flex: 1,
    width: undefined,
    justifyContent: 'center',
    gap: 10,
  },
  vCutout: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    ...cutoutShadow,
  },
  vCutoutLarge: {
    width: 92,
    height: 82,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.56)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.65)',
    padding: 6,
  },
  vImg: {
    width: '100%',
    height: '100%',
  },
});
