import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

/** "Active": sporty streetwear/running vibe in obsidian + fresh sage telemetry bar. */
export function TemplateActiveRun({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      {/* Top kinetic header */}
      <View style={styles.topBar}>
        <Text style={styles.badge}>DAILY RUN · FIT</Text>
        <Text style={styles.date}>{look.dateLabel.toUpperCase()}</Text>
      </View>

      {/* Main dynamic visual */}
      <View style={styles.stage}>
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

      {/* Fresh sage telemetry strip */}
      <View style={styles.telemetry}>
        <View style={styles.metricCol}>
          <Text style={styles.metricVal}>{`${look.tempC}°C`}</Text>
          <Text style={styles.metricLbl}>CLIMA</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricCol}>
          <Text style={styles.metricVal} numberOfLines={1}>
            {look.cityName.slice(0, 9).toUpperCase()}
          </Text>
          <Text style={styles.metricLbl}>CIUDAD</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricCol}>
          <Text style={styles.metricVal}>{String(pieces.length).padStart(2, '0')}</Text>
          <Text style={styles.metricLbl}>PIEZAS</Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.styleLabel} numberOfLines={1}>
          {look.styleLabel.toUpperCase()}
        </Text>
        <Text style={styles.brand}>me Fly</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#121513',
    padding: 14,
    justifyContent: 'space-between',
    gap: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    fontFamily: fonts.uiBold,
    fontSize: 9,
    letterSpacing: 1.8,
    color: '#B8D8B2',
  },
  date: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9,
    letterSpacing: 1.2,
    color: '#8E9990',
  },
  stage: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#F5F7F4',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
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
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: '#5F6660',
  },
  telemetry: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D241F',
    borderWidth: 1,
    borderColor: 'rgba(184, 216, 178, 0.35)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricVal: {
    fontFamily: fonts.uiBold,
    fontSize: 13.5,
    color: '#B8D8B2',
    letterSpacing: 0.4,
  },
  metricLbl: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 7.5,
    letterSpacing: 1.4,
    color: '#8E9990',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(184, 216, 178, 0.22)',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  styleLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 11,
    letterSpacing: 1.8,
    color: '#FAF8F5',
    flexShrink: 1,
  },
  brand: {
    fontFamily: fonts.editorialItalic,
    fontSize: 16,
    color: '#B8D8B2',
  },
});
