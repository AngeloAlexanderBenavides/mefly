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

export function TemplateStudioTable({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="magStudioBg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#ECE5DA" />
              <Stop offset="65%" stopColor="#DFD6C8" />
              <Stop offset="100%" stopColor="#D3C8B8" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#magStudioBg)" />
        </Svg>
      </View>

      <View style={styles.content}>
        <View style={styles.masthead}>
          <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
          <Text style={styles.sub} numberOfLines={1}>
            {`LOOKBOOK DIARIO · ${look.dateLabel.toUpperCase()}`}
          </Text>
        </View>

        <View style={styles.frameWrap}>
          <View style={styles.photoFrame}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
            ) : (
              <View style={styles.moodboardInner}>
                {pieces.length === 0 ? (
                  <Text style={styles.emptyText}>Sube tu ropa</Text>
                ) : (
                  <View style={styles.moodboardGrid}>
                    {pieces.slice(0, 3).map((g, i) => (
                      <View
                        key={g.id}
                        style={[
                          styles.moodPiece,
                          pieces.length === 1 && styles.moodPieceSingle,
                          pieces.length >= 2 && i === 0 && styles.moodPieceTop,
                        ]}
                      >
                        <Image
                          source={resolveGarmentCutout(g)}
                          style={styles.moodImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{look.styleLabel.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.spread}>
          {pieces.map((g, idx) => (
            <View key={g.id} style={styles.cutoutItem}>
              <View style={styles.cutoutWrap}>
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
  );
}

const cutoutShadow =
  Platform.OS === 'web'
    ? ({ filter: 'drop-shadow(0 8px 10px rgba(24, 24, 26, 0.2))' } as object)
    : {
        shadowColor: '#18181A',
        shadowOpacity: 0.18,
        shadowRadius: 7,
        shadowOffset: { width: 0, height: 5 },
      };

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#E5DDD0',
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
    width: 86,
    height: 32,
  },
  sub: {
    marginTop: 3,
    fontFamily: fonts.uiBold,
    fontSize: 9,
    letterSpacing: 1.6,
    color: colors.textPrimary,
  },
  frameWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  photoFrame: {
    width: '62%',
    aspectRatio: 0.78,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 5,
    borderColor: colors.bgCanvas,
    backgroundColor: '#F6F1EA',
    shadowColor: '#18181A',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  moodboardInner: {
    flex: 1,
    padding: 8,
    paddingBottom: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6F1EA',
  },
  moodboardGrid: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodPiece: {
    width: '46%',
    height: '45%',
    alignItems: 'center',
    justifyContent: 'center',
    ...cutoutShadow,
  },
  moodPieceSingle: {
    width: '90%',
    height: '90%',
  },
  moodPieceTop: {
    width: '86%',
    height: '52%',
  },
  moodImg: {
    width: '100%',
    height: '100%',
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 15,
    color: colors.textSecondary,
  },
  badge: {
    position: 'absolute',
    bottom: 7,
    left: 7,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(250, 248, 245, 0.92)',
  },
  badgeText: {
    fontFamily: fonts.uiBold,
    fontSize: 7.5,
    letterSpacing: 0.8,
    color: colors.textPrimary,
  },
  spread: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(24, 24, 26, 0.12)',
  },
  cutoutItem: {
    flex: 1,
    alignItems: 'center',
  },
  cutoutWrap: {
    width: '100%',
    height: 54,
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
  },
});
