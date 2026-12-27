import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Garment, Outfit } from '../../types/models';
import { FlatlayCollage } from '../FlatlayCollage';

interface GarmentLooksListProps {
  matchingOutfits: Outfit[];
  garments: Garment[];
  onEquipAndGo: () => void;
  onTryOutfit: (outfitId: string) => void;
}

export function GarmentLooksList({
  matchingOutfits,
  garments,
  onEquipAndGo,
  onTryOutfit,
}: GarmentLooksListProps) {
  return (
    <View style={styles.looksCard}>
      {matchingOutfits.length === 0 ? (
        <View style={styles.emptyLooks}>
          <Text style={styles.emptyLooksTitle}>Aún no está en ningún look guardado</Text>
          <Text style={styles.emptyLooksSub}>
            Cuelga esta prenda en tu Clóset para combinarla y guardarla como tu look del día.
          </Text>
          <Pressable style={styles.primaryBtn} onPress={onEquipAndGo}>
            <Text style={styles.primaryBtnText}>Crear look con esta prenda</Text>
          </Pressable>
        </View>
      ) : (
        matchingOutfits.map((o) => (
          <View key={o.id} style={styles.lookRow}>
            <View style={styles.lookThumb}>
              <FlatlayCollage
                itemIds={o.itemIds.slice(0, 3)}
                garments={garments}
                size={52}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.lookTitle} numberOfLines={1}>
                {o.title}
              </Text>
              <Text style={styles.lookMeta}>
                {`${o.styleLabel} · ${o.itemIds.length} ${o.itemIds.length === 1 ? 'prenda' : 'prendas'}`}
              </Text>
            </View>
            <Pressable
              style={styles.lookTryBtn}
              onPress={() => onTryOutfit(o.id)}
            >
              <Text style={styles.lookTryText}>Probar look</Text>
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  looksCard: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    padding: 14,
    gap: 10,
  },
  emptyLooks: {
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 10,
    gap: 10,
  },
  emptyLooksTitle: {
    fontFamily: fonts.editorial,
    fontSize: 19,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyLooksSub: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  primaryBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.surfacePure },
  lookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 16,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  lookThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.bgSurface,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookTitle: { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: colors.textPrimary },
  lookMeta: { fontFamily: fonts.ui, fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
  lookTryBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
  },
  lookTryText: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.surfacePure },
});
