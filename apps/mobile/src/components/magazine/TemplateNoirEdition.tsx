import React from 'react';
import { Image, StyleSheet, Text, TextStyle, View } from 'react-native';
import { IS_WEB } from '../../lib/platform';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

const WEB_NOWRAP: TextStyle | undefined = IS_WEB
  ? ({ whiteSpace: 'nowrap' } as unknown as TextStyle)
  : undefined;

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateNoirEdition({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      {/* Top obsidian masthead */}
      <View style={styles.topRow}>
        <Text style={[styles.edition, WEB_NOWRAP]} numberOfLines={1}>
          NIGHT EDITION
        </Text>
        <Text style={[styles.issue, WEB_NOWRAP]} numberOfLines={1}>
          {`NO. ${String(look.issueNumber).padStart(2, '0')}`}
        </Text>
      </View>

      <Text style={styles.brand}>me Fly</Text>

      {/* Center gallery or photo */}
      <View style={styles.stage}>
        {photoUri ? (
          <View style={styles.photoWrap}>
            <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
            <View style={styles.photoVignette} />
          </View>
        ) : pieces.length === 0 ? (
          <Text style={styles.emptyText}>Sube tu ropa</Text>
        ) : (
          <View style={styles.grid}>
            {pieces.map((g, i) => (
              <View
                key={g.id}
                style={[
                  styles.tile,
                  pieces.length === 1 && styles.tileSingle,
                  pieces.length === 3 && i === 2 && styles.tileWide,
                ]}
              >
                <Image
                  source={resolveGarmentCutout(g)}
                  style={styles.cutout}
                  resizeMode="contain"
                />
                <Text style={styles.tileIdx}>{`0${i + 1}`}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Bottom champagne caption */}
      <View style={styles.footer}>
        <View style={styles.footerTop}>
          <Text style={styles.styleTitle} numberOfLines={1}>
            {look.styleLabel}
          </Text>
          <Text style={[styles.metaPill, WEB_NOWRAP]} numberOfLines={1}>
            {`${look.tempC}°C`}
          </Text>
        </View>
        <Text style={styles.subMeta} numberOfLines={1}>
          {`${look.dateLabel} · ${look.cityName} · ${pieces.length} piezas`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#18181A',
    padding: 16,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  edition: {
    fontFamily: fonts.uiBold,
    fontSize: 9,
    letterSpacing: 2.2,
    color: colors.accentPrimary,
    flexShrink: 0,
  },
  issue: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9.5,
    letterSpacing: 1.4,
    color: '#A7A19A',
    flexShrink: 0,
  },
  brand: {
    fontFamily: fonts.editorialItalic,
    fontSize: 22,
    color: '#FAF8F5',
    marginTop: 2,
  },
  stage: {
    flex: 1,
    marginVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoWrap: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(201, 138, 126, 0.45)',
    position: 'relative',
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  photoVignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.14)',
  },
  grid: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignContent: 'center',
    justifyContent: 'center',
  },
  tile: {
    width: '47.5%',
    aspectRatio: 0.92,
    backgroundColor: '#242428',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.12)',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tileSingle: {
    width: '84%',
    aspectRatio: 0.85,
  },
  tileWide: {
    width: '97%',
    aspectRatio: 2.0,
  },
  cutout: {
    width: '100%',
    height: '100%',
  },
  tileIdx: {
    position: 'absolute',
    top: 6,
    right: 8,
    fontFamily: fonts.uiBold,
    fontSize: 8,
    letterSpacing: 1,
    color: colors.accentPrimary,
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 16,
    color: '#A7A19A',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(201, 138, 126, 0.42)',
    paddingTop: 10,
    gap: 3,
  },
  footerTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  styleTitle: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: '#FAF8F5',
    flexShrink: 1,
  },
  metaPill: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    color: colors.accentPrimary,
    letterSpacing: 1,
    flexShrink: 0,
  },
  subMeta: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: '#B5AEA6',
    letterSpacing: 0.4,
  },
});
