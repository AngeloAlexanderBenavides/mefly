import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

const SPROCKET_COUNT = 13;

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

/** Refined "Film": authentic 35mm widescreen horizontal cinema frames with amber film markings. */
export function TemplateFilmStrip({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 3);
  const frameBase = 24 + (look.issueNumber % 10);

  return (
    <View style={styles.root}>
      {/* Left 35mm sprocket rail */}
      <View style={styles.sprocketCol}>
        {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
          <View key={`l-${i}`} style={styles.sprocket} />
        ))}
      </View>

      {/* Center widescreen cinema column */}
      <View style={styles.centerCol}>
        <View style={styles.edgeHeader}>
          <Text style={styles.amberText}>MEFLY 400</Text>
          <Text style={styles.amberText}>{`${frameBase}A  ▶`}</Text>
        </View>

        {/* Frame 1 — Wide hero (photo or main outfit pair) */}
        <View style={styles.wideFrame}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
          ) : pieces.length === 0 ? (
            <Text style={styles.emptyText}>Sube tu ropa</Text>
          ) : (
            <View style={styles.pairRow}>
              {pieces.slice(0, 2).map((g) => (
                <Image
                  key={g.id}
                  source={resolveGarmentCutout(g)}
                  style={styles.pairCutout}
                  resizeMode="contain"
                />
              ))}
            </View>
          )}
          <Text style={styles.frameStamp}>{`${frameBase}A`}</Text>
        </View>

        <View style={styles.midMark}>
          <Text style={styles.dimMark}>{`${look.dateLabel.toUpperCase()} · ${look.cityName.toUpperCase()}`}</Text>
          <Text style={styles.amberText}>{`${look.tempC}°C`}</Text>
        </View>

        {/* Frame 2 — Wide second cinema strip */}
        <View style={styles.wideFrame}>
          {pieces.length === 0 ? (
            <Text style={styles.emptyText}>Agrega prendas</Text>
          ) : (
            <View style={styles.pairRow}>
              {(photoUri ? pieces : pieces.slice(1).length > 0 ? pieces.slice(1) : pieces)
                .slice(0, 3)
                .map((g) => (
                  <Image
                    key={g.id}
                    source={resolveGarmentCutout(g)}
                    style={styles.pairCutout}
                    resizeMode="contain"
                  />
                ))}
            </View>
          )}
          <Text style={styles.frameStamp}>{`${frameBase + 1}A`}</Text>
        </View>

        <View style={styles.edgeFooter}>
          <Text style={styles.styleLabel} numberOfLines={1}>
            {look.styleLabel}
          </Text>
          <Text style={styles.amberText}>35MM</Text>
        </View>
      </View>

      {/* Right 35mm sprocket rail */}
      <View style={styles.sprocketCol}>
        {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
          <View key={`r-${i}`} style={styles.sprocket} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#141210',
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  sprocketCol: {
    width: 17,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  sprocket: {
    width: 9,
    height: 12,
    borderRadius: 2.5,
    backgroundColor: '#2B2724',
  },
  centerCol: {
    flex: 1,
    paddingHorizontal: 6,
    justifyContent: 'space-between',
    gap: 6,
  },
  edgeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amberText: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
    color: '#D9A06B',
  },
  dimMark: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 8,
    letterSpacing: 1.2,
    color: '#9C9286',
  },
  wideFrame: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    borderRadius: 6,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    padding: 8,
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  pairRow: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    gap: 8,
  },
  pairCutout: {
    flex: 1,
    height: '92%',
  },
  frameStamp: {
    position: 'absolute',
    bottom: 4,
    right: 7,
    fontFamily: fonts.uiBold,
    fontSize: 8,
    letterSpacing: 1,
    color: '#C87D42',
    backgroundColor: 'rgba(250, 248, 245, 0.85)',
    paddingHorizontal: 4,
    borderRadius: 2,
  },
  midMark: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 1,
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 13,
    color: '#625E5A',
  },
  edgeFooter: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  styleLabel: {
    fontFamily: fonts.editorialItalic,
    fontSize: 16,
    color: '#FAF8F5',
    flexShrink: 1,
  },
});
