import React from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateMinimalCover({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      {/* High-contrast dark ink editorial masthead */}
      <View style={styles.masthead}>
        <Text style={styles.brand}>ME FLY</Text>
        <View style={styles.metaRight}>
          <Text style={styles.metaText}>{`ED. ${String(look.issueNumber).padStart(2, '0')}`}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.metaText}>{`${look.tempC}°C`}</Text>
        </View>
      </View>

      {/* Center hero */}
      <View style={styles.body}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.fullPhoto} resizeMode="cover" />
        ) : pieces.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Sube tu ropa</Text>
          </View>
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
                <Text style={styles.tileIndex}>{`0${i + 1}`}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Crisp bottom editorial index */}
      <View style={styles.bottomBar}>
        <View style={styles.titleRow}>
          <Text style={styles.styleTitle} numberOfLines={1}>
            {look.styleLabel}
          </Text>
          <Text style={styles.dateText}>{`${look.dateLabel} · ${look.cityName}`}</Text>
        </View>
        {pieces.length > 0 && (
          <View style={styles.listRow}>
            {pieces.map((g, i) => (
              <Text key={g.id} style={styles.listItem} numberOfLines={1}>
                <Text style={styles.listNum}>{`0${i + 1} `}</Text>
                {g.name}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const cutoutShadow =
  Platform.OS === 'web'
    ? ({ filter: 'drop-shadow(0 8px 12px rgba(24, 24, 26, 0.16))' } as object)
    : {
        shadowColor: '#18181A',
        shadowOpacity: 0.16,
        shadowRadius: 7,
        shadowOffset: { width: 0, height: 5 },
      };

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  masthead: {
    backgroundColor: '#18181A',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    fontFamily: fonts.editorial,
    fontSize: 18,
    letterSpacing: 3.5,
    color: '#FAF8F5',
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.4,
    color: '#D8CCBC',
  },
  metaDot: {
    color: colors.accentPrimary,
    fontSize: 12,
  },
  body: {
    flex: 1,
    backgroundColor: '#F4EFE7',
    justifyContent: 'center',
    position: 'relative',
  },
  fullPhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 14,
    alignContent: 'center',
    justifyContent: 'center',
  },
  tile: {
    width: '47.5%',
    aspectRatio: 0.94,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.7)',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tileSingle: {
    width: '82%',
    aspectRatio: 0.85,
  },
  tileWide: {
    width: '97%',
    aspectRatio: 2.05,
  },
  cutout: {
    width: '100%',
    height: '100%',
    ...cutoutShadow,
  },
  tileIndex: {
    position: 'absolute',
    top: 6,
    left: 8,
    fontFamily: fonts.uiBold,
    fontSize: 8,
    letterSpacing: 0.8,
    color: colors.accentPrimaryHover,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: fonts.editorialItalic,
    fontSize: 16,
    color: colors.textSecondary,
  },
  bottomBar: {
    backgroundColor: '#FAF8F5',
    borderTopWidth: 1,
    borderTopColor: '#18181A',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  styleTitle: {
    fontFamily: fonts.editorial,
    fontSize: 18,
    color: colors.textPrimary,
  },
  dateText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9.5,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  listRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  listItem: {
    fontFamily: fonts.ui,
    fontSize: 9,
    color: colors.textSecondary,
    maxWidth: '47%',
  },
  listNum: {
    fontFamily: fonts.uiBold,
    color: colors.textPrimary,
  },
});
