import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

const ROTATIONS = ['-2.6deg', '2.1deg', '1.8deg', '-2.2deg'];

export function TemplateScrapbook({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      <View style={styles.topStamp}>
        <Text style={styles.stampLabel}>DIARIO DE ESTILO</Text>
        <Text style={styles.stampDate}>{look.dateLabel}</Text>
      </View>

      <View style={styles.board}>
        {photoUri ? (
          <View style={styles.photoScrap}>
            <View style={styles.tapeTop} />
            <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
          </View>
        ) : pieces.length === 0 ? (
          <Text style={styles.emptyText}>Sube tu ropa</Text>
        ) : (
          <View style={styles.scrapGrid}>
            {pieces.map((g, i) => (
              <View
                key={g.id}
                style={[
                  styles.scrapCard,
                  pieces.length === 1 && styles.scrapSingle,
                  { transform: [{ rotate: ROTATIONS[i % ROTATIONS.length] }] },
                ]}
              >
                <View style={[styles.tapeSmall, i % 2 === 1 && styles.tapeRight]} />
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
        <View style={styles.notePill}>
          <Text style={styles.noteTitle} numberOfLines={1}>
            {look.styleLabel}
          </Text>
          <Text style={styles.noteSub} numberOfLines={1}>
            {`${look.cityName} · ${look.tempC}°C`}
          </Text>
        </View>
        <Text style={styles.signature}>me Fly</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F2EDE6',
    padding: 15,
    justifyContent: 'space-between',
  },
  topStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 204, 188, 0.8)',
    paddingBottom: 7,
  },
  stampLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 9,
    letterSpacing: 1.8,
    color: colors.textSecondary,
  },
  stampDate: {
    fontFamily: fonts.editorialItalic,
    fontSize: 13,
    color: colors.accentPrimaryHover,
  },
  board: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  photoScrap: {
    width: '88%',
    height: '88%',
    backgroundColor: '#FFFFFF',
    padding: 9,
    paddingBottom: 20,
    transform: [{ rotate: '-1.8deg' }],
    shadowColor: '#18181A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
    position: 'relative',
  },
  tapeTop: {
    position: 'absolute',
    top: -10,
    alignSelf: 'center',
    width: 68,
    height: 19,
    backgroundColor: 'rgba(201, 138, 126, 0.42)',
    zIndex: 4,
    transform: [{ rotate: '1.5deg' }],
  },
  fullPhoto: {
    width: '100%',
    height: '100%',
  },
  scrapGrid: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 11,
    alignContent: 'center',
    justifyContent: 'center',
  },
  scrapCard: {
    width: '44%',
    aspectRatio: 0.88,
    backgroundColor: '#FFFFFF',
    padding: 7,
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.5)',
    shadowColor: '#18181A',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    position: 'relative',
  },
  scrapSingle: {
    width: '74%',
    aspectRatio: 0.84,
  },
  tapeSmall: {
    position: 'absolute',
    top: -7,
    left: '26%',
    width: 34,
    height: 12,
    backgroundColor: 'rgba(201, 138, 126, 0.44)',
    zIndex: 3,
    transform: [{ rotate: '-4deg' }],
  },
  tapeRight: {
    transform: [{ rotate: '5deg' }],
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
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  notePill: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  noteTitle: {
    fontFamily: fonts.editorial,
    fontSize: 16,
    color: colors.textPrimary,
  },
  noteSub: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.textSecondary,
  },
  signature: {
    fontFamily: fonts.editorialItalic,
    fontSize: 19,
    color: colors.accentPrimaryHover,
  },
});
