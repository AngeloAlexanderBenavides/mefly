import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GarmentIllustration } from '../../src/components/GarmentIllustration';
import { useApp } from '../../src/context/AppContext';
import { colors, fonts, radii } from '../../src/theme/tokens';

const CATEGORIES = ['Todos', 'Tops', 'Abrigos', 'Inferiores', 'Vestidos', 'Calzado', 'Accesorios'] as const;

export default function ClosetScreen() {
  const router = useRouter();
  const { garments, equipped, equipGarment, deleteGarment } = useApp();
  const [category, setCategory] = useState<string>('Todos');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return garments.filter((g) => {
      const okCat = category === 'Todos' || g.category === category;
      const okQ =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.color.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [garments, category, query]);

  const equippedIds = useMemo(() => new Set(Object.values(equipped).filter(Boolean)), [equipped]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <View>
            <Text style={styles.overline}>TU COLECCIÓN</Text>
            <Text style={styles.title}>Mi Armario</Text>
          </View>
          <View style={styles.freeBadge}>
            <Text style={styles.freeText}>Ilimitado gratis</Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={17} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar blazer, jeans, blanco..."
            placeholderTextColor={colors.textSecondary}
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <Pressable key={c} style={[styles.chip, active && styles.chipActive]} onPress={() => setCategory(c)}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.grid}>
          {filtered.map((g) => {
            const active = equippedIds.has(g.id);
            return (
              <Pressable
                key={g.id}
                style={[styles.card, active && styles.cardActive]}
                onPress={() => {
                  equipGarment(g.id);
                  router.push('/(tabs)');
                }}
              >
                <View style={[styles.sourceTag, g.source === 'photo' && styles.sourceReal]}>
                  <Text style={[styles.sourceText, g.source === 'photo' && styles.sourceTextReal]}>
                    {g.source === 'photo' ? 'Tu foto' : 'Semilla'}
                  </Text>
                </View>

                <View style={styles.thumb}>
                  <GarmentIllustration svgKey={g.svgKey} imageUrl={g.imageUrl} size={86} />
                </View>

                <View style={styles.metaRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name} numberOfLines={1}>{g.name}</Text>
                    <Text style={styles.sub}>{g.color} · {g.wearCount} usos</Text>
                  </View>
                  {g.source === 'photo' && (
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        deleteGarment(g.id);
                      }}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={16} color={colors.error} />
                    </Pressable>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { paddingBottom: 104 },
  head: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 12, paddingBottom: 12 },
  overline: { fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 1.4, color: colors.accentPrimaryHover },
  title: { fontFamily: fonts.editorial, fontSize: 28, color: colors.textPrimary, marginTop: 2 },
  freeBadge: { backgroundColor: colors.successSoft, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 },
  freeText: { fontFamily: fonts.uiBold, fontSize: 11, color: colors.success },

  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 18, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: radii.pill, paddingHorizontal: 14, paddingVertical: 10 },
  searchInput: { flex: 1, fontFamily: fonts.ui, fontSize: 14, color: colors.textPrimary },

  chips: { paddingHorizontal: 18, paddingVertical: 12, gap: 7 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderSubtle },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accentPrimary },
  chipText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.textPrimary },

  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10 },
  card: { width: '48.2%', backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 18, padding: 11, position: 'relative' },
  cardActive: { borderColor: colors.accentPrimary, backgroundColor: colors.accentCardBg },
  sourceTag: { position: 'absolute', top: 8, right: 8, backgroundColor: colors.bgSurface, borderRadius: 99, paddingHorizontal: 6, paddingVertical: 2, zIndex: 4 },
  sourceReal: { backgroundColor: colors.successSoft },
  sourceText: { fontFamily: fonts.uiBold, fontSize: 9, color: colors.textSecondary, textTransform: 'uppercase' },
  sourceTextReal: { color: colors.success },
  thumb: { height: 104, backgroundColor: colors.bgCanvas, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  name: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textPrimary },
  sub: { fontFamily: fonts.ui, fontSize: 11, color: colors.textSecondary, marginTop: 1 },
});
