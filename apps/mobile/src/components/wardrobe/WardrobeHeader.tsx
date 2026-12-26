import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';

export const WARDROBE_FILTERS = [
  'Todos',
  'Tops',
  'Abrigos',
  'Inferiores',
  'Vestidos',
  'Calzado',
  'Accesorios',
  'Favoritos ♥',
  'Poco uso',
] as const;

export type WardrobeFilter = (typeof WARDROBE_FILTERS)[number];

interface WardrobeHeaderProps {
  count: number;
  cols: 2 | 3;
  onToggleCols: () => void;
  query: string;
  onChangeQuery: (value: string) => void;
  activeFilter: WardrobeFilter;
  onSelectFilter: (filter: WardrobeFilter) => void;
}

export function WardrobeHeader({
  count,
  cols,
  onToggleCols,
  query,
  onChangeQuery,
  activeFilter,
  onSelectFilter,
}: WardrobeHeaderProps) {
  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        } as unknown as ViewStyle)
      : undefined;

  const countLabel = `${count} ${count === 1 ? 'prenda' : 'prendas'}`;

  return (
    <View style={[styles.container, webBlurStyle]}>
      <Text style={styles.overline}>TU COLECCIÓN</Text>

      <View style={styles.titleRow}>
        <Text style={styles.title}>Mi Armario</Text>
        <View style={styles.controls}>
          <View style={styles.countPill}>
            <Text style={styles.countText}>{countLabel}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.iconToggle, pressed && styles.iconTogglePressed]}
            onPress={onToggleCols}
            accessibilityLabel={cols === 2 ? 'Cambiar a 3 columnas' : 'Cambiar a 2 columnas'}
            accessibilityRole="button"
          >
            <Ionicons
              name={cols === 2 ? 'grid-outline' : 'apps-outline'}
              size={15}
              color={colors.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons
          name="search-outline"
          size={16}
          color={colors.textSecondary}
          style={styles.searchIcon}
        />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Buscar blazer, jeans, blanco..."
          placeholderTextColor="#9A938C"
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <Pressable
            style={styles.clearBtn}
            onPress={() => onChangeQuery('')}
            hitSlop={8}
            accessibilityLabel="Limpiar búsqueda"
            accessibilityRole="button"
          >
            <Ionicons name="close" size={13} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {WARDROBE_FILTERS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <Pressable
              key={filter}
              style={({ pressed }) => [
                styles.chip,
                active && styles.chipActive,
                pressed && styles.chipPressed,
              ]}
              onPress={() => onSelectFilter(filter)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: 'rgba(250, 248, 245, 0.92)',
    zIndex: 20,
  },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.5,
    color: colors.accentPrimary,
    marginBottom: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 28,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countPill: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  countText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  iconToggle: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTogglePressed: {
    backgroundColor: colors.bgSurface,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingLeft: 14,
    paddingRight: 10,
    height: 40,
    marginBottom: 11,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  filterRow: {
    gap: 7,
    paddingBottom: 2,
    paddingRight: 6,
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
  chipPressed: {
    opacity: 0.85,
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
});
