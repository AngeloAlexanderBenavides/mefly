import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { fonts } from '../../theme/tokens';
import { MagazineLookData, resolveGarmentCutout } from './magazineTypes';

interface Props {
  look: MagazineLookData;
  photoUri?: string | null;
}

/** "Gala": deep espresso velvet evening card with double hairline antique-gold frame. */
export function TemplateGalaVelvet({ look, photoUri }: Props) {
  const pieces = look.items.slice(0, 4);

  return (
    <View style={styles.root}>
      <View style={styles.outerFrame}>
        <View style={styles.innerFrame}>
          <Text style={styles.monogram}>M · F</Text>
          <Text style={styles.edition}>SOIRÉE COLLECTION</Text>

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

          <View style={styles.footer}>
            <Text style={styles.styleTitle} numberOfLines={1}>
              {look.styleLabel}
            </Text>
            <View style={styles.ornamentRow}>
              <View style={styles.line} />
              <Text style={styles.meta}>{`${look.dateLabel} · ${look.cityName}`}</Text>
              <View style={styles.line} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1E1816',
    padding: 12,
  },
  outerFrame: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 122, 0.55)',
    padding: 5,
  },
  innerFrame: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 122, 0.35)',
    paddingHorizontal: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monogram: {
    fontFamily: fonts.editorial,
    fontSize: 16,
    letterSpacing: 4,
    color: '#D4AF7A',
  },
  edition: {
    fontFamily: fonts.uiBold,
    fontSize: 8,
    letterSpacing: 2.2,
    color: '#C7B59C',
    marginTop: 2,
  },
  stage: {
    flex: 1,
    width: '100%',
    marginVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(250, 248, 245, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 122, 0.25)',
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
    backgroundColor: 'rgba(250, 248, 245, 0.92)',
    borderRadius: 6,
    padding: 6,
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
    color: '#D4AF7A',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    gap: 5,
  },
  styleTitle: {
    fontFamily: fonts.editorialItalic,
    fontSize: 22,
    color: '#FAF8F5',
  },
  ornamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212, 175, 122, 0.45)',
  },
  meta: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#D4AF7A',
  },
});
