import React, { useMemo, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Garment, Outfit } from '../../types/models';
import { SavedLookCard } from './SavedLookCard';

const IDEA_FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'ootd', label: 'Mis OOTD' },
  { key: 'saved', label: 'Guardados' },
  { key: 'Casual Chic', label: 'Casual Chic' },
  { key: 'Oficina', label: 'Oficina' },
  { key: 'Minimalista', label: 'Minimalista' },
  { key: 'Noche', label: 'Noche' },
] as const;

interface LooksIdeasGridProps {
  outfits: Outfit[];
  garments: Garment[];
  onTryOutfit: (outfitId: string) => void;
  onShareOutfit: (outfit: Outfit) => void;
  onToggleFavorite: (outfitId: string) => void;
}

const GRID_PADDING = 16;
const GRID_GAP = 12;

export function LooksIdeasGrid({
  outfits,
  garments,
  onTryOutfit,
  onShareOutfit,
  onToggleFavorite,
}: LooksIdeasGridProps) {
  const { width: windowWidth } = useWindowDimensions();
  const [filter, setFilter] = useState<string>('all');
  const [containerWidth, setContainerWidth] = useState(windowWidth);

  const garmentById = useMemo(() => {
    const map = new Map<string, Garment>();
    garments.forEach((g) => map.set(g.id, g));
    return map;
  }, [garments]);

  const filtered = useMemo(() => {
    if (filter === 'all') return outfits;
    if (filter === 'saved') return outfits.filter((o) => o.isFavorite);
    if (filter === 'ootd') return outfits.filter((o) => o.kind === 'ootd');
    return outfits.filter((o) => o.styleLabel === filter);
  }, [outfits, filter]);

  const cardWidth = Math.floor((Math.max(0, containerWidth - GRID_PADDING * 2) - GRID_GAP) / 2);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - containerWidth) > 0.5) {
      setContainerWidth(w);
    }
  };

  return (
    <View onLayout={handleLayout}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {IDEA_FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Sin looks aquí todavía</Text>
          <Text style={styles.emptySub}>
            Prueba otro filtro o guarda tus combinaciones favoritas.
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {filtered.map((o) => {
            const items = o.itemIds
              .map((id) => garmentById.get(id))
              .filter((g): g is Garment => Boolean(g));
            return (
              <SavedLookCard
                key={o.id}
                outfit={o}
                items={items}
                cardWidth={cardWidth}
                onTryOn={() => onTryOutfit(o.id)}
                onShare={() => onShareOutfit(o)}
                onToggleFavorite={() => onToggleFavorite(o.id)}
              />
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 12,
    gap: 7,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: radii.pill,
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  chipText: {
    fontFamily: fonts.uiMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  chipTextActive: {
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: GRID_PADDING,
    gap: GRID_GAP,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 28,
  },
  emptyTitle: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  emptySub: {
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
