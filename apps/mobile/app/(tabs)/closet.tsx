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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WardrobeGarmentCard } from '../../src/components/wardrobe/WardrobeGarmentCard';
import {
  WardrobeFilter,
  WardrobeHeader,
} from '../../src/components/wardrobe/WardrobeHeader';
import { SortMode, WardrobeSortBar } from '../../src/components/wardrobe/WardrobeSortBar';
import { useApp } from '../../src/context/AppContext';
import { colors, fonts, radii } from '../../src/theme/tokens';

const GRID_PADDING = 16;

export default function ClosetScreen() {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const {
    garments,
    equipped,
    equipGarment,
    toggleFavoriteGarment,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<WardrobeFilter>('Todos');
  const [query, setQuery] = useState('');
  const [cols, setCols] = useState<2 | 3>(2);
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [containerWidth, setContainerWidth] = useState<number>(windowWidth);

  const realPhotoCount = useMemo(
    () => garments.filter((g) => g.source === 'photo').length,
    [garments]
  );

  const equippedIds = useMemo(
    () => new Set(Object.values(equipped).filter((id): id is string => Boolean(id))),
    [equipped]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = garments.filter((g) => {
      let okCat = true;
      if (activeFilter === 'Favoritos ♥') {
        okCat = Boolean(g.isFavorite);
      } else if (activeFilter === 'Poco uso') {
        okCat = g.wearCount <= 2;
      } else if (activeFilter !== 'Todos') {
        okCat = g.category === activeFilter;
      }

      const okQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.color.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);

      return okCat && okQuery;
    });

    if (sortMode === 'least') {
      return [...list].sort((a, b) => a.wearCount - b.wearCount);
    }
    if (sortMode === 'most') {
      return [...list].sort((a, b) => b.wearCount - a.wearCount);
    }
    return list;
  }, [garments, activeFilter, query, sortMode]);

  const gap = cols === 3 ? 9 : 12;
  const availableWidth = Math.max(0, containerWidth - GRID_PADDING * 2);
  const cardWidth = Math.floor((availableWidth - gap * (cols - 1)) / cols);

  const handleCycleSort = () => {
    setSortMode((prev) => (prev === 'recent' ? 'least' : prev === 'least' ? 'most' : 'recent'));
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (nextWidth > 0 && Math.abs(nextWidth - containerWidth) > 0.5) {
      setContainerWidth(nextWidth);
    }
  };

  const handleEquipAndGo = (garmentId: string) => {
    equipGarment(garmentId);
    router.push('/(tabs)');
  };

  const handleOpenDetail = (garmentId: string) => {
    router.push(`/garment/${garmentId}`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']} onLayout={handleLayout}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        keyboardShouldPersistTaps="handled"
      >
        <WardrobeHeader
          count={filtered.length}
          cols={cols}
          onToggleCols={() => setCols((c) => (c === 2 ? 3 : 2))}
          query={query}
          onChangeQuery={setQuery}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />

        <View>
          {realPhotoCount < 3 && (
            <Pressable
              style={styles.uploadBanner}
              onPress={() => router.push('/upload')}
            >
              <View style={styles.uploadBannerIcon}>
                <Ionicons name="sparkles-outline" size={18} color={colors.accentPrimaryHover} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.uploadBannerTitle}>Arma tu armario real</Text>
                <Text style={styles.uploadBannerSub}>
                  {realPhotoCount === 0
                    ? 'Tienes 3 básicos de ejemplo · sube 1 foto y sacamos toda tu ropa.'
                    : `Llevas ${realPhotoCount} ${realPhotoCount === 1 ? 'prenda real' : 'prendas reales'} · sube otra foto para más combinaciones.`}
                </Text>
              </View>
              <View style={styles.uploadBannerBtn}>
                <Text style={styles.uploadBannerBtnText}>+ Subir</Text>
              </View>
            </Pressable>
          )}

          <WardrobeSortBar
            activeFilter={activeFilter}
            sortMode={sortMode}
            onCycleSort={handleCycleSort}
          />

          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No encontramos prendas</Text>
              <Text style={styles.emptySub}>
                {activeFilter === 'Favoritos ♥'
                  ? 'Toca el corazón en cualquier prenda para guardarla aquí.'
                  : activeFilter === 'Poco uso'
                    ? '¡Bien! Estás usando todo tu armario.'
                    : 'Prueba otra búsqueda o cambia el filtro.'}
              </Text>
            </View>
          ) : (
            <View style={[styles.grid, { gap }]}>
              {filtered.map((g) => (
                <WardrobeGarmentCard
                  key={g.id}
                  garment={g}
                  cols={cols}
                  cardWidth={cardWidth}
                  isEquipped={equippedIds.has(g.id)}
                  onPress={() => handleOpenDetail(g.id)}
                  onTryOn={() => handleEquipAndGo(g.id)}
                  onToggleFavorite={() => toggleFavoriteGarment(g.id)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  scroll: {
    paddingBottom: 108,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: GRID_PADDING,
  },
  uploadBanner: {
    marginHorizontal: GRID_PADDING,
    marginTop: 6,
    marginBottom: 8,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  uploadBannerIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBannerTitle: {
    fontFamily: fonts.uiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  uploadBannerSub: {
    fontFamily: fonts.ui,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textSecondary,
    marginTop: 1,
  },
  uploadBannerBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  uploadBannerBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.surfacePure,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 54,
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
    lineHeight: 19,
  },
});
