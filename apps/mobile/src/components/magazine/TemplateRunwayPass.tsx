import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 2, 1];

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

export function TemplateRunwayPass({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      <View style={styles.ticket}>
        {/* Top invite header */}
        <View style={styles.header}>
          <Text style={styles.overline}>FRONT ROW · PASS</Text>
          <Text style={styles.seat}>{`SEAT ${String(look.issueNumber).padStart(2, '0')}A`}</Text>
        </View>

        {/* Main visual stage */}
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

        {/* Perforated divider with side notches */}
        <View style={styles.perfRow}>
          <View style={[styles.notch, styles.notchLeft]} />
          <View style={styles.dashLine} />
          <View style={[styles.notch, styles.notchRight]} />
        </View>

        {/* Bottom ticket stub */}
        <View style={styles.stub}>
          <View style={styles.stubMeta}>
            <View style={{ flex: 1 }}>
              <Text style={styles.stubTitle} numberOfLines={1}>
                {look.styleLabel}
              </Text>
              <Text style={styles.stubSub} numberOfLines={1}>
                {`${look.dateLabel} · ${look.cityName} · ${look.tempC}°C`}
              </Text>
            </View>
            <View style={styles.countBox}>
              <Text style={styles.countNum}>{pieces.length}</Text>
              <Text style={styles.countLbl}>PIEZAS</Text>
            </View>
          </View>

          <View style={styles.barcodeRow}>
            {BARCODE_WIDTHS.map((w, idx) => (
              <View
                key={`b-${idx}`}
                style={[styles.bar, { width: w }]}
              />
            ))}
            <Text style={styles.codeLabel}>MEFLY · LOOKBOOK</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#E8E0D4',
    padding: 14,
  },
  ticket: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 204, 188, 0.7)',
  },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: colors.textPrimary,
  },
  seat: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.4,
    color: colors.accentPrimaryHover,
  },
  stage: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullPhoto: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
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
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.6)',
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSingle: {
    width: '84%',
    aspectRatio: 0.85,
  },
  cellWide: {
    width: '97%',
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
  perfRow: {
    height: 18,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  dashLine: {
    flex: 1,
    height: 1,
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBBDAE',
    marginHorizontal: 14,
  },
  notch: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#E8E0D4',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  notchLeft: {
    left: -10,
  },
  notchRight: {
    right: -10,
  },
  stub: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 13,
    gap: 10,
  },
  stubMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  stubTitle: {
    fontFamily: fonts.editorial,
    fontSize: 19,
    color: colors.textPrimary,
  },
  stubSub: {
    fontFamily: fonts.ui,
    fontSize: 10.5,
    color: colors.textSecondary,
    marginTop: 1,
  },
  countBox: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#FFFFFF',
  },
  countNum: {
    fontFamily: fonts.editorial,
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  countLbl: {
    fontFamily: fonts.uiBold,
    fontSize: 7.5,
    letterSpacing: 1,
    color: colors.textSecondary,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2.5,
    paddingTop: 2,
  },
  bar: {
    height: 18,
    backgroundColor: colors.textPrimary,
    opacity: 0.85,
  },
  codeLabel: {
    marginLeft: 'auto',
    fontFamily: fonts.uiBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
    color: colors.textSecondary,
  },
});
