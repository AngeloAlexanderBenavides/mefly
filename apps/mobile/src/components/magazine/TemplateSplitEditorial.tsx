import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateSplitEditorial({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      {/* Left 42% terracotta editorial column */}
      <View style={styles.leftCol}>
        <View>
          <Text style={styles.brand}>ME FLY</Text>
          <Text style={styles.issueNum}>{String(look.issueNumber).padStart(2, '0')}</Text>
          <Text style={styles.styleTitle} numberOfLines={2}>
            {look.styleLabel}
          </Text>
        </View>

        <View style={styles.creditsWrap}>
          {pieces.map((g, i) => (
            <Text key={g.id} style={styles.creditLine} numberOfLines={1}>
              {`0${i + 1} · ${g.name}`}
            </Text>
          ))}
        </View>

        <View style={styles.leftFoot}>
          <Text style={styles.footText}>{look.dateLabel}</Text>
          <Text style={styles.footText}>{`${look.cityName} · ${look.tempC}°C`}</Text>
        </View>
      </View>

      {/* Right 58% ivory garment/photo column */}
      <View style={styles.rightCol}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
        ) : pieces.length === 0 ? (
          <Text style={styles.emptyText}>Sube tu ropa</Text>
        ) : (
          <View style={styles.stack}>
            {pieces.map((g) => (
              <View key={g.id} style={styles.stackItem}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FAF8F5',
  },
  leftCol: {
    width: '42%',
    backgroundColor: '#B87B6F',
    paddingHorizontal: 13,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  brand: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 2.2,
    color: '#FAF8F5',
  },
  issueNum: {
    fontFamily: fonts.editorial,
    fontSize: 44,
    lineHeight: 46,
    color: '#FFFFFF',
    marginTop: 10,
  },
  styleTitle: {
    fontFamily: fonts.editorialItalic,
    fontSize: 17,
    lineHeight: 20,
    color: '#FAF8F5',
    marginTop: 6,
  },
  creditsWrap: {
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.35)',
    paddingTop: 10,
  },
  creditLine: {
    fontFamily: fonts.uiMedium,
    fontSize: 9.5,
    color: '#FAF8F5',
  },
  leftFoot: {
    gap: 2,
  },
  footText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: 'rgba(250, 248, 245, 0.86)',
  },
  rightCol: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  stack: {
    flex: 1,
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 12,
    justifyContent: 'space-evenly',
    alignItems: 'center',
    gap: 6,
  },
  stackItem: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cutout: {
    width: '92%',
    height: '92%',
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 14,
    color: '#625E5A',
  },
});
