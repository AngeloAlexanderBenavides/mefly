import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlatlayCollage } from '../../src/components/FlatlayCollage';
import { useApp } from '../../src/context/AppContext';
import { resolveGarmentLayer } from '../../src/lib/fashionAssets';
import { colors, fonts, radii } from '../../src/theme/tokens';
import type {
  GarmentCategory,
  GarmentSeason,
  LaundryStatus,
} from '../../src/types/models';

const CATEGORIES: GarmentCategory[] = [
  'Tops',
  'Abrigos',
  'Inferiores',
  'Vestidos',
  'Calzado',
  'Accesorios',
];

const SEASON_OPTIONS: Array<{
  key: GarmentSeason;
  label: string;
  warmth: number;
}> = [
  { key: 'all', label: 'Todo el año', warmth: 2 },
  { key: 'warm', label: 'Calor', warmth: 1 },
  { key: 'mild', label: 'Templado', warmth: 3 },
  { key: 'cold', label: 'Frío', warmth: 4 },
];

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
    if (Platform.OS === 'web') {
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
        {/* Hero Garment Showcase */}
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

        {/* Segmented Control */}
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
          <View style={styles.formCard}>
            <View style={styles.field}>
              <Text style={styles.label}>Nombre</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Ej. Blazer beige oversize"
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Categoría</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {CATEGORIES.map((c) => {
                  const active = category === c;
                  return (
                    <Pressable
                      key={c}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setCategory(c)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {c}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Estado</Text>
              <View style={styles.toggleRow}>
                <Pressable
                  style={[
                    styles.togglePill,
                    laundryStatus === 'clean' && styles.togglePillCleanActive,
                  ]}
                  onPress={() => setLaundryStatus('clean')}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={15}
                    color={laundryStatus === 'clean' ? colors.success : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.toggleText,
                      laundryStatus === 'clean' && styles.toggleTextActive,
                    ]}
                  >
                    Limpia
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.togglePill,
                    laundryStatus === 'laundry' && styles.togglePillLaundryActive,
                  ]}
                  onPress={() => setLaundryStatus('laundry')}
                >
                  <Ionicons
                    name="water-outline"
                    size={15}
                    color={laundryStatus === 'laundry' ? colors.accentPrimaryHover : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.toggleText,
                      laundryStatus === 'laundry' && styles.toggleTextLaundryActive,
                    ]}
                  >
                    En lavandería
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Temporada / Clima</Text>
              <View style={styles.seasonGrid}>
                {SEASON_OPTIONS.map((opt) => {
                  const active = season === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      style={[styles.chip, styles.seasonChip, active && styles.chipActive]}
                      onPress={() => setSeason(opt.key)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Color</Text>
              <View style={styles.colorInputRow}>
                <View
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: garment.colorHex || '#D8CCBC' },
                  ]}
                />
                <TextInput
                  value={color}
                  onChangeText={setColor}
                  placeholder="Ej. Beige, Negro, Celeste"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.input, { flex: 1 }]}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Marca (opcional)</Text>
              <TextInput
                value={brand}
                onChangeText={setBrand}
                placeholder="Ej. Zara, Mango, Local"
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Notas (opcional)</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Ej. Queda genial con tenis blancos o blazer"
                placeholderTextColor={colors.textSecondary}
                style={[styles.input, styles.textArea]}
                multiline
              />
            </View>

            <View style={styles.usageRow}>
              <Ionicons name="repeat-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.usageStat}>{`${usesLabel} en tus looks`}</Text>
            </View>

            <Pressable
              style={[styles.saveBtn, saving && { opacity: 0.7 }]}
              onPress={() => void handleSave()}
              disabled={saving}
            >
              <Text style={styles.saveBtnText}>
                {saving ? 'Guardando…' : 'Guardar cambios'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.looksCard}>
            {matchingOutfits.length === 0 ? (
              <View style={styles.emptyLooks}>
                <Text style={styles.emptyLooksTitle}>Aún no está en ningún look guardado</Text>
                <Text style={styles.emptyLooksSub}>
                  Cuelga esta prenda en tu Clóset para combinarla y guardarla como tu look del día.
                </Text>
                <Pressable style={styles.primaryBtn} onPress={handleEquipAndGo}>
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
                    onPress={() => {
                      tryOutfitOnAvatar(o.id);
                      router.push('/(tabs)');
                    }}
                  >
                    <Text style={styles.lookTryText}>Probar look</Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  topTitle: {
    fontFamily: fonts.editorial,
    fontSize: 19,
    color: colors.textPrimary,
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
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
  iconCircleFav: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  favGlyph: {
    fontSize: 17,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  favGlyphActive: {
    color: colors.error,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 42,
    gap: 14,
  },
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
  originPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  originText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textSecondary,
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
  statusPillLaundry: {
    backgroundColor: colors.accentSoft,
  },
  statusText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.success,
  },
  statusTextLaundry: {
    color: colors.accentPrimaryHover,
  },
  heroImageWrap: {
    width: 196,
    height: 196,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroName: {
    fontFamily: fonts.editorial,
    fontSize: 24,
    lineHeight: 28,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: 4,
  },
  heroMeta: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 3,
  },
  heroActionRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 14,
  },
  primaryBtn: {
    flex: 1.3,
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.surfacePure,
  },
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
  softBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: colors.textPrimary,
  },
  segText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  segTextActive: {
    color: colors.surfacePure,
  },
  formCard: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    padding: 16,
    gap: 14,
  },
  field: {
    gap: 6,
  },
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  input: {
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.textPrimary,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  chipRow: {
    gap: 7,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  chipActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  chipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.surfacePure,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  togglePill: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  togglePillCleanActive: {
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
  },
  togglePillLaundryActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  toggleText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  toggleTextActive: {
    color: colors.success,
  },
  toggleTextLaundryActive: {
    color: colors.accentPrimaryHover,
  },
  seasonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  seasonChip: {
    minWidth: '46%',
    flex: 1,
    alignItems: 'center',
  },
  colorInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  colorSwatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  usageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 2,
  },
  usageStat: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  saveBtn: {
    backgroundColor: colors.accentPrimary,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14,
    color: colors.surfacePure,
  },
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
  lookTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  lookMeta: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
    marginTop: 2,
  },
  lookTryBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
  },
  lookTryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.surfacePure,
  },
  missingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
  },
  missingTitle: {
    fontFamily: fonts.editorial,
    fontSize: 21,
    color: colors.textPrimary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
