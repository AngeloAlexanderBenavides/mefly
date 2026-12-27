import React from 'react';
import { Image, Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

/** "Solar": warm sunlit terracotta/sand Mediterranean card with organic asymmetric window. */
export function TemplateSunlitWarm({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  const webBg =
    Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(160deg, #F6E6D4 0%, #E7C3A8 52%, #D49A7E 100%)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View style={[styles.root, webBg]}>
      <View style={styles.topRow}>
        <Text style={styles.kicker}>SOLAR · {look.cityName.toUpperCase()}</Text>
        <Text style={styles.temp}>{`${look.tempC}°C`}</Text>
      </View>

      <View style={styles.windowFrame}>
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
      </View>

      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.styleTitle} numberOfLines={1}>
            {look.styleLabel}
          </Text>
          <Text style={styles.sub}>{`${look.dateLabel} · ${pieces.length} piezas`}</Text>
        </View>
        <Text style={styles.brand}>me Fly</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#E5BF9F',
    padding: 16,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    fontFamily: fonts.uiBold,
    fontSize: 9,
    letterSpacing: 1.8,
    color: '#5C3A2B',
  },
  temp: {
    fontFamily: fonts.editorial,
    fontSize: 16,
    color: '#3D251B',
  },
  windowFrame: {
    flex: 1,
    marginVertical: 12,
    backgroundColor: '#FAF5EE',
    borderTopLeftRadius: 88,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 88,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.72)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  grid: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignContent: 'center',
    justifyContent: 'center',
  },
  cell: {
    width: '47%',
    aspectRatio: 0.9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSingle: {
    width: '82%',
    aspectRatio: 0.85,
  },
  cellWide: {
    width: '96%',
    aspectRatio: 1.9,
  },
  cutout: {
    width: '100%',
    height: '100%',
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 15,
    color: '#6E4B3A',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  styleTitle: {
    fontFamily: fonts.editorial,
    fontSize: 22,
    color: '#2F1B13',
  },
  sub: {
    fontFamily: fonts.uiMedium,
    fontSize: 10.5,
    color: '#4F3024',
  },
  brand: {
    fontFamily: fonts.editorialItalic,
    fontSize: 18,
    color: '#2F1B13',
  },
});
