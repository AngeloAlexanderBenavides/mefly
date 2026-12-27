import React from 'react';
import { Image, Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

/** "Aura": soft blush, peach & champagne ambient glow with a frosted floating frame. */
export function TemplateAuraGlow({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  const webBg =
    Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(circle at 22% 18%, #F7D4CB 0%, rgba(247,212,203,0) 56%), radial-gradient(circle at 82% 80%, #E7D5C4 0%, rgba(231,213,196,0) 58%), linear-gradient(155deg, #FDF5F0 0%, #F4E6DF 55%, #EEE2D7 100%)',
        } as unknown as ViewStyle)
      : undefined;

  const webGlass =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View style={[styles.root, webBg]}>
      <View style={styles.orbTop} />
      <View style={styles.orbBottom} />

      <View style={styles.header}>
        <Text style={styles.kicker}>AURA · ED. {String(look.issueNumber).padStart(2, '0')}</Text>
        <Text style={styles.temp}>{`${look.tempC}°C`}</Text>
      </View>

      <View style={[styles.glassFrame, webGlass]}>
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
        <Text style={styles.styleTitle} numberOfLines={1}>
          {look.styleLabel}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {`${look.dateLabel} · ${look.cityName} · me Fly`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5E7E0',
    padding: 16,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  orbTop: {
    position: 'absolute',
    top: -40,
    left: -30,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(201, 138, 126, 0.22)',
  },
  orbBottom: {
    position: 'absolute',
    bottom: -36,
    right: -28,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(214, 184, 152, 0.28)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  kicker: {
    fontFamily: fonts.uiBold,
    fontSize: 9,
    letterSpacing: 2,
    color: colors.accentPrimaryHover,
  },
  temp: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    color: colors.textPrimary,
  },
  glassFrame: {
    flex: 1,
    marginVertical: 12,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    zIndex: 2,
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
    width: '84%',
    aspectRatio: 0.84,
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
    color: colors.textSecondary,
  },
  footer: {
    alignItems: 'center',
    gap: 2,
    zIndex: 2,
  },
  styleTitle: {
    fontFamily: fonts.editorialItalic,
    fontSize: 22,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.uiMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.textSecondary,
  },
});
