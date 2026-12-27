import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

const SPROCKET_COUNT = 12;

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateFilmStrip({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 3);
  const frameItems: Array<{ code: string; kind: 'photo' | 'garment'; index: number }> = photoUri
    ? [
        { code: '01A', kind: 'photo', index: 0 },
        ...pieces.slice(0, 2).map((_, i) => ({
          code: `0${i + 2}A`,
          kind: 'garment' as const,
          index: i,
        })),
      ]
    : pieces.map((_, i) => ({
        code: `0${i + 1}A`,
        kind: 'garment' as const,
        index: i,
      }));

  return (
    <View style={styles.root}>
      {/* Left 35mm sprocket margin */}
      <View style={styles.sprocketCol}>
        {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
          <View key={`l-${i}`} style={styles.sprocket} />
        ))}
      </View>

      {/* Center frames column */}
      <View style={styles.centerCol}>
        <View style={styles.topMeta}>
          <Text style={styles.filmStock}>MEFLY 400</Text>
          <Text style={styles.filmDate}>{look.dateLabel}</Text>
        </View>

        <View style={styles.framesWrap}>
          {frameItems.length === 0 ? (
            <View style={styles.emptyFrame}>
              <Text style={styles.emptyText}>Sube tu ropa</Text>
            </View>
          ) : (
            frameItems.map((fr) => {
              const garment = pieces[fr.index];
              return (
                <View key={fr.code} style={styles.frameRow}>
                  <View style={styles.frameBox}>
                    {fr.kind === 'photo' && photoUri ? (
                      <Image
                        source={{ uri: photoUri }}
                        style={styles.framePhoto}
                        resizeMode="cover"
                      />
                    ) : garment ? (
                      <Image
                        source={resolveGarmentCutout(garment)}
                        style={styles.frameCutout}
                        resizeMode="contain"
                      />
                    ) : null}
                  </View>
                  <Text style={styles.frameCode}>{fr.code}</Text>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.bottomMeta}>
          <Text style={styles.styleLabel} numberOfLines={1}>
            {look.styleLabel}
          </Text>
          <Text style={styles.cityMeta}>{`${look.cityName} · ${look.tempC}°C`}</Text>
        </View>
      </View>

      {/* Right 35mm sprocket margin */}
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
    backgroundColor: '#1C1B1A',
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  sprocketCol: {
    width: 18,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  sprocket: {
    width: 9,
    height: 13,
    borderRadius: 2,
    backgroundColor: '#363330',
  },
  centerCol: {
    flex: 1,
    paddingHorizontal: 8,
    justifyContent: 'space-between',
  },
  topMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 6,
  },
  filmStock: {
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 1.8,
    color: colors.accentPrimary,
  },
  filmDate: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 8.5,
    letterSpacing: 1,
    color: '#B8B0A6',
  },
  framesWrap: {
    flex: 1,
    gap: 7,
    justifyContent: 'center',
  },
  frameRow: {
    flex: 1,
    position: 'relative',
  },
  frameBox: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    borderRadius: 3,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  framePhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  frameCutout: {
    width: '92%',
    height: '92%',
  },
  frameCode: {
    position: 'absolute',
    bottom: 3,
    right: 6,
    fontFamily: fonts.uiBold,
    fontSize: 7.5,
    letterSpacing: 0.8,
    color: colors.accentPrimaryHover,
    backgroundColor: 'rgba(250, 248, 245, 0.85)',
    paddingHorizontal: 4,
    borderRadius: 2,
  },
  emptyFrame: {
    flex: 1,
    backgroundColor: '#2A2826',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 15,
    color: '#B8B0A6',
  },
  bottomMeta: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 6,
    paddingTop: 6,
  },
  styleLabel: {
    fontFamily: fonts.editorialItalic,
    fontSize: 15,
    color: '#FAF8F5',
    flexShrink: 1,
  },
  cityMeta: {
    fontFamily: fonts.uiMedium,
    fontSize: 8.5,
    color: '#B8B0A6',
  },
});
