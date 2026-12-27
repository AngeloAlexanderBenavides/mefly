import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  GarmentInfoForm,
  GarmentLooksList,
  SEASON_OPTIONS,
} from '../../src/components/wardrobe';
import { useApp } from '../../src/context/AppContext';
import { resolveGarmentLayer } from '../../src/lib/fashionAssets';
import { IS_WEB } from '../../src/lib/platform';
import { colors, fonts, radii } from '../../src/theme/tokens';
import type {
  GarmentCategory,
  GarmentSeason,
  LaundryStatus,
} from '../../src/types/models';

export default function GarmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    garments,
    outfits,
    equipGarment,
    tryOutfitOnAvatar,
    updateGarment,
    logGarmentWear,
    deleteGarment,
    toggleFavoriteGarment,
  } = useApp();

  const garment = useMemo(
    () => garments.find((g) => g.id === id) ?? null,
    [garments, id]
  );

  const [tab, setTab] = useState<'info' | 'looks'>('info');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<GarmentCategory>('Tops');
  const [laundryStatus, setLaundryStatus] = useState<LaundryStatus>('clean');
  const [season, setSeason] = useState<GarmentSeason>('all');
  const [color, setColor] = useState('');
  const [brand, setBrand] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!garment) return;
    setName(garment.name);
    setCategory(garment.category);
    setLaundryStatus(garment.laundryStatus ?? 'clean');
    setSeason(garment.season ?? 'all');
    setColor(garment.color);
    setBrand(garment.brand ?? '');
    setNotes(garment.notes ?? '');
  }, [garment?.id]);

  const matchingOutfits = useMemo(() => {
    if (!garment) return [];
    return outfits.filter((o) => o.itemIds.includes(garment.id));
  }, [outfits, garment]);

  if (!garment) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <Pressable
            style={styles.iconCircle}
            onPress={() => router.back()}
            accessibilityLabel="Volver"
          >
            <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
          </Pressable>
          <Text style={styles.topTitle}>Ficha de prenda</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.missingBox}>
          <Text style={styles.missingTitle}>No encontramos esta prenda</Text>
          <Pressable style={styles.primaryBtn} onPress={() => router.back()}>
            <Text style={styles.primaryBtnText}>Volver al armario</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const source = garment.imageUrl
    ? { uri: garment.imageUrl }
    : resolveGarmentLayer(garment.svgKey);
  const isFav = Boolean(garment.isFavorite);
  const isLaundry = laundryStatus === 'laundry';
  const usesLabel = `Usada ${garment.wearCount} ${garment.wearCount === 1 ? 'vez' : 'veces'}`;

  const handleSave = async () => {
    setSaving(true);
    try {
      const seasonMeta = SEASON_OPTIONS.find((s) => s.key === season);
      await updateGarment(garment.id, {
        name: name.trim() || garment.name,
        category,
        laundryStatus,
        season,
        warmthLevel: seasonMeta?.warmth ?? garment.warmthLevel,
        color: color.trim() || garment.color,
        brand: brand.trim(),
        notes: notes.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    const performDelete = async () => {
      await deleteGarment(garment.id);
      router.back();
    };
    if (IS_WEB) {
      const ok =
        typeof window !== 'undefined'
          ? window.confirm(`¿Eliminar "${garment.name}" de tu armario?`)
          : true;
      if (ok) void performDelete();
      return;
    }
    Alert.alert(
      'Eliminar prenda',
      `¿Quieres quitar "${garment.name}" de tu armario?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => void performDelete() },
      ]
    );
  };

  const handleEquipAndGo = () => {
    equipGarment(garment.id);
    router.push('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          style={styles.iconCircle}
          onPress={() => router.back()}
          accessibilityLabel="Volver"
        >
          <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.topTitle}>Ficha de prenda</Text>
        <View style={styles.topActions}>
          <Pressable
            style={[styles.iconCircle, isFav && styles.iconCircleFav]}
            onPress={() => toggleFavoriteGarment(garment.id)}
            accessibilityLabel={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          >
            <Ionicons
              name={isFav ? 'heart' : 'heart-outline'}
              size={18}
              color={isFav ? colors.error : colors.textSecondary}
            />
          </Pressable>
          <Pressable
            style={styles.iconCircle}
            onPress={confirmDelete}
            accessibilityLabel="Eliminar prenda"
          >
            <Ionicons name="trash-outline" size={17} color={colors.error} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroCard}>
          <View style={styles.heroBadges}>
            <View />
            <View style={[styles.statusPill, isLaundry && styles.statusPillLaundry]}>
              <Ionicons
                name={isLaundry ? 'water-outline' : 'checkmark-circle-outline'}
                size={12}
                color={isLaundry ? colors.accentPrimaryHover : colors.success}
              />
              <Text style={[styles.statusText, isLaundry && styles.statusTextLaundry]}>
                {isLaundry ? 'En lavandería' : 'Limpia'}
              </Text>
            </View>
          </View>

          <View style={styles.heroImageWrap}>
            <Image source={source} style={styles.heroImage} resizeMode="contain" />
          </View>

          <Text style={styles.heroName} numberOfLines={2}>
            {garment.name}
          </Text>
          <Text style={styles.heroMeta}>
            {`${garment.category} · ${garment.color} · ${usesLabel}`}
          </Text>

          <View style={styles.heroActionRow}>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={handleEquipAndGo}
            >
              <Text style={styles.primaryBtnText}>Probar en Clóset</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.softBtn, pressed && styles.pressed]}
              onPress={() => void logGarmentWear(garment.id)}
            >
              <Text style={styles.softBtnText}>+1 Uso hoy</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.segmented}>
          <Pressable
            style={[styles.segBtn, tab === 'info' && styles.segBtnActive]}
            onPress={() => setTab('info')}
          >
            <Text style={[styles.segText, tab === 'info' && styles.segTextActive]}>
              Información
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segBtn, tab === 'looks' && styles.segBtnActive]}
            onPress={() => setTab('looks')}
          >
            <Text style={[styles.segText, tab === 'looks' && styles.segTextActive]}>
              {`Looks (${matchingOutfits.length})`}
            </Text>
          </Pressable>
        </View>

        {tab === 'info' ? (
          <GarmentInfoForm
            garment={garment}
            name={name}
            setName={setName}
            category={category}
            setCategory={setCategory}
            laundryStatus={laundryStatus}
            setLaundryStatus={setLaundryStatus}
            season={season}
            setSeason={setSeason}
            color={color}
            setColor={setColor}
            brand={brand}
            setBrand={setBrand}
            notes={notes}
            setNotes={setNotes}
            usesLabel={usesLabel}
            saving={saving}
            onSave={() => void handleSave()}
          />
        ) : (
          <GarmentLooksList
            matchingOutfits={matchingOutfits}
            garments={garments}
            onEquipAndGo={handleEquipAndGo}
            onTryOutfit={(outfitId) => {
              tryOutfitOnAvatar(outfitId);
              router.push('/(tabs)');
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  topTitle: { fontFamily: fonts.editorial, fontSize: 19, color: colors.textPrimary },
  topActions: { flexDirection: 'row', gap: 8 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleFav: { backgroundColor: colors.accentSoft, borderColor: colors.accentPrimary },
  scroll: { paddingHorizontal: 16, paddingBottom: 42, gap: 14 },
  heroCard: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
  },
  heroBadges: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.successSoft,
  },
  statusPillLaundry: { backgroundColor: colors.accentSoft },
  statusText: { fontFamily: fonts.uiSemiBold, fontSize: 10.5, color: colors.success },
  statusTextLaundry: { color: colors.accentPrimaryHover },
  heroImageWrap: {
    width: 196,
    height: 196,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  heroImage: { width: '100%', height: '100%' },
  heroName: {
    fontFamily: fonts.editorial,
    fontSize: 24,
    lineHeight: 28,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: 4,
  },
  heroMeta: { fontFamily: fonts.ui, fontSize: 12.5, color: colors.textSecondary, marginTop: 3 },
  heroActionRow: { flexDirection: 'row', gap: 8, width: '100%', marginTop: 14 },
  primaryBtn: {
    flex: 1.3,
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.surfacePure },
  softBtn: {
    flex: 0.9,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
    borderRadius: radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  softBtnText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textPrimary },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
  },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: radii.pill, alignItems: 'center' },
  segBtnActive: { backgroundColor: colors.textPrimary },
  segText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  segTextActive: { color: colors.surfacePure },
  missingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  missingTitle: { fontFamily: fonts.editorial, fontSize: 21, color: colors.textPrimary },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
