import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../../theme/tokens';
import type { WardrobeFilter } from './WardrobeHeader';

export type SortMode = 'recent' | 'least' | 'most';

const SORT_LABELS: Record<SortMode, string> = {
  recent: 'Recientes',
  least: 'Menos usados',
  most: 'Más usados',
};

interface WardrobeSortBarProps {
  activeFilter: WardrobeFilter;
  sortMode: SortMode;
  onCycleSort: () => void;
}

export function WardrobeSortBar({
  activeFilter,
  sortMode,
  onCycleSort,
}: WardrobeSortBarProps) {
  const subtitle =
    activeFilter === 'Poco uso'
      ? 'Prendas para darles más vida'
      : activeFilter === 'Favoritos'
        ? 'Tus imprescindibles guardados'
        : 'Toca una prenda para abrir su ficha';

  return (
    <View style={styles.strip}>
      <Text style={styles.subtitle} numberOfLines={1}>
        {subtitle}
      </Text>
      <Pressable
        style={({ pressed }) => [styles.sortBtn, pressed && styles.sortBtnPressed]}
        onPress={onCycleSort}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Ordenar: ${SORT_LABELS[sortMode]}`}
      >
        <Ionicons name="swap-vertical-outline" size={13} color={colors.textPrimary} />
        <Text style={styles.sortText}>{SORT_LABELS[sortMode]}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 10,
  },
  subtitle: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortBtnPressed: {
    opacity: 0.65,
  },
  sortText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.textPrimary,
  },
});
