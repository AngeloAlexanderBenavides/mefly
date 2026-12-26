import React, { useState } from 'react';
import { ActivityIndicator, Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../src/context/AppContext';
import { analyzeOutfitPhoto } from '../src/lib/api';
import { colors, fonts, radii } from '../src/theme/tokens';
import { GarmentSlot, PhotoCandidate } from '../src/types/models';

const DEMO_ASSET = require('../assets/brand/ref-share-card.jpg');

const SLOT_CHIPS: Array<{ key: GarmentSlot; label: string }> = [
  { key: 'torso', label: 'Top' },
  { key: 'outer', label: 'Abrigo' },
  { key: 'legs', label: 'Inferior' },
  { key: 'dress', label: 'Vestido' },
  { key: 'shoes', label: 'Calzado' },
  { key: 'bag', label: 'Bolso' },
];

function resolveAssetUri(asset: ImageSourcePropType): string {
  if (typeof asset === 'string') return asset;
  if (
    asset &&
    typeof asset === 'object' &&
    'uri' in asset &&
    typeof (asset as { uri?: unknown }).uri === 'string'
  ) {
    return (asset as { uri: string }).uri;
  }
  return Image.resolveAssetSource?.(asset)?.uri ?? '';
}

export default function UploadScreen() {
  const router = useRouter();
  const { addGarmentsFromPhoto, showMessage } = useApp();

  const [mode, setMode] = useState<'single' | 'outfit'>('outfit');
  const [selectedSlot, setSelectedSlot] = useState<GarmentSlot>('torso');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [candidates, setCandidates] = useState<PhotoCandidate[]>([]);
  const [provider, setProvider] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const pickImage = async (useCamera: boolean) => {
    try {
      const perm = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!perm.granted) {
        showMessage('Necesitamos permiso para acceder a tus fotos');
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });

      if (!result.canceled && result.assets[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
        setCandidates([]);
        setNote(null);
      }
    } catch {
      showMessage('No se pudo abrir la galería/cámara en este dispositivo');
    }
  };

  const handleAnalyze = async () => {
    const uriToUse = photoUri ?? resolveAssetUri(DEMO_ASSET);
    if (!photoUri) setPhotoUri(uriToUse);

    setAnalyzing(true);
    setProvider(null);
    const res = await analyzeOutfitPhoto(
      uriToUse,
      photoUri ? 'garment.jpg' : 'demo-outfit.jpg',
      { mode, slot: selectedSlot }
    );
    setCandidates(res.candidates);
    setProvider(res.provider);
    setNote(res.note);
    setAnalyzing(false);
  };

  const toggleCandidate = (idx: number) => {
    setCandidates((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, selected: c.selected === false } : c))
    );
  };

  const updateCandidateName = (idx: number, nextName: string) => {
    setCandidates((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, name: nextName } : c))
    );
  };

  const handleSave = async (equipImmediately: boolean) => {
    if (!photoUri || !candidates.some((c) => c.selected !== false)) return;
    setSaving(true);
    await addGarmentsFromPhoto(photoUri, candidates, { equipImmediately });
    setSaving(false);
    router.replace(equipImmediately ? '/(tabs)' : '/(tabs)/closet');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Text style={styles.title}>Subir prenda al Clóset</Text>
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={20} color={colors.textPrimary} />
          </Pressable>
        </View>
        <Text style={styles.sub}>
          Recortamos tu prenda en PNG transparente para colgarla y combinarla al instante en tu Clóset.
        </Text>

        {/* Mode toggle: 1 Prenda vs Outfit completo */}
        <View style={styles.modeSeg}>
          <Pressable
            style={[styles.modeBtn, mode === 'single' && styles.modeBtnActive]}
            onPress={() => {
              setMode('single');
              setCandidates([]);
            }}
          >
            <Text style={[styles.modeText, mode === 'single' && styles.modeTextActive]}>
              1 Prenda (Clóset)
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeBtn, mode === 'outfit' && styles.modeBtnActive]}
            onPress={() => {
              setMode('outfit');
              setCandidates([]);
            }}
          >
            <Text style={[styles.modeText, mode === 'outfit' && styles.modeTextActive]}>
              Outfit completo
            </Text>
          </Pressable>
        </View>

        {mode === 'single' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slotStrip}>
            {SLOT_CHIPS.map((s) => {
              const active = selectedSlot === s.key;
              return (
                <Pressable
                  key={s.key}
                  style={[styles.slotChip, active && styles.slotChipActive]}
                  onPress={() => {
                    setSelectedSlot(s.key);
                    setCandidates([]);
                  }}
                >
                  <Text style={[styles.slotChipText, active && styles.slotChipTextActive]}>
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.preview}>
          <Image source={photoUri ? { uri: photoUri } : DEMO_ASSET} style={styles.previewImg} resizeMode="cover" />
          {analyzing && (
            <View style={styles.scanOverlay}>
              <ActivityIndicator color="#FFFFFF" size="large" />
              <Text style={styles.scanText}>
                {mode === 'outfit'
                  ? 'Detectando prendas y creando recortes de estudio…'
                  : 'Limpiando prenda en estudio IA…'}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.btnRow}>
          <Pressable style={styles.btnOutline} onPress={() => pickImage(false)}>
            <Ionicons name="images-outline" size={16} color={colors.textPrimary} />
            <Text style={styles.btnOutlineText}>Galería</Text>
          </Pressable>
          <Pressable style={styles.btnOutline} onPress={() => pickImage(true)}>
            <Ionicons name="camera-outline" size={16} color={colors.textPrimary} />
            <Text style={styles.btnOutlineText}>Cámara</Text>
          </Pressable>
        </View>

        <Pressable style={styles.btnAnalyze} onPress={handleAnalyze} disabled={analyzing}>
          <Text style={styles.btnAnalyzeText}>
            {analyzing ? 'Procesando…' : mode === 'single' ? 'Recortar y preparar prenda ✨' : 'Analizar outfit ✨'}
          </Text>
        </Pressable>

        {candidates.length > 0 && (
          <View style={styles.results}>
            <Text style={styles.overline}>LISTA PARA COLGAR EN TU CLÓSET</Text>
            {note ? <Text style={styles.note}>{note}</Text> : null}

            {candidates.map((c, idx) => {
              const checked = c.selected !== false;
              return (
                <Pressable key={`${c.slot}-${idx}`} style={[styles.itemRow, checked && styles.itemRowOn]} onPress={() => toggleCandidate(idx)}>
                  <View style={styles.cutoutThumb}>
                    {c.cutout_data_url ? (
                      <Image source={{ uri: c.cutout_data_url }} style={styles.cutoutImg} resizeMode="contain" />
                    ) : (
                      <View style={[styles.colorDot, { backgroundColor: c.color_hex }]} />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <TextInput
                      value={c.name}
                      onChangeText={(txt) => updateCandidateName(idx, txt)}
                      placeholder="Nombre de la prenda"
                      placeholderTextColor={colors.textSecondary}
                      style={styles.itemNameInput}
                    />
                    <Text style={styles.itemSub}>
                      {c.category} · {c.color} · {provider === 'gemini+cf_flux2_tryoff' ? '✨ Try-Off IA' : c.cutout_data_url ? '✨ Luz de estudio' : `${Math.round(c.confidence * 100)}%`}
                    </Text>
                  </View>
                  <Ionicons
                    name={checked ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={checked ? colors.accentPrimary : colors.borderStrong}
                  />
                </Pressable>
              );
            })}

            <View style={styles.saveRow}>
              <Pressable style={styles.btnSave} onPress={() => handleSave(true)} disabled={saving}>
                <Text style={styles.btnSaveText}>
                  {saving ? 'Guardando…' : 'Guardar y colgar en mi Clóset'}
                </Text>
              </Pressable>
            </View>
            <Pressable style={styles.btnSecondaryLink} onPress={() => handleSave(false)} disabled={saving}>
              <Text style={styles.btnSecondaryLinkText}>Solo guardar en Mi Armario</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { padding: 20, paddingBottom: 40 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.editorial, fontSize: 24, color: colors.textPrimary },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.bgSurface, alignItems: 'center', justifyContent: 'center' },
  sub: { fontFamily: fonts.ui, fontSize: 13, color: colors.textSecondary, marginTop: 6, lineHeight: 19 },

  modeSeg: { flexDirection: 'row', backgroundColor: colors.bgSurface, borderRadius: radii.pill, padding: 4, marginTop: 14 },
  modeBtn: { flex: 1, paddingVertical: 9, borderRadius: radii.pill, alignItems: 'center' },
  modeBtnActive: { backgroundColor: colors.textPrimary },
  modeText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  modeTextActive: { color: colors.textInverse },

  slotStrip: { paddingVertical: 10, gap: 7 },
  slotChip: { paddingHorizontal: 13, paddingVertical: 6, borderRadius: radii.pill, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle },
  slotChipActive: { backgroundColor: colors.accentPrimary, borderColor: colors.accentPrimary },
  slotChipText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },
  slotChipTextActive: { color: '#FFFFFF' },

  preview: { height: 260, borderRadius: 22, overflow: 'hidden', backgroundColor: '#F2EEE5', marginTop: 8, position: 'relative' },
  previewImg: { width: '100%', height: '100%' },
  scanOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(24,24,26,0.52)', alignItems: 'center', justifyContent: 'center', gap: 10 },
  scanText: { color: '#FFFFFF', fontFamily: fonts.uiSemiBold, fontSize: 13 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btnOutline: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surfacePure, borderRadius: radii.pill, paddingVertical: 11 },
  btnOutlineText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textPrimary },
  btnAnalyze: { marginTop: 10, backgroundColor: colors.accentSoft, borderRadius: radii.pill, paddingVertical: 13, alignItems: 'center' },
  btnAnalyzeText: { fontFamily: fonts.uiBold, fontSize: 13.5, color: colors.textPrimary },
  results: { marginTop: 18 },
  overline: { fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 1.4, color: colors.success, marginBottom: 4 },
  note: { fontFamily: fonts.ui, fontSize: 11.5, color: colors.textSecondary, marginBottom: 10, lineHeight: 16 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 14, padding: 10, marginBottom: 8 },
  itemRowOn: { borderColor: colors.accentPrimary },
  cutoutThumb: { width: 52, height: 52, borderRadius: 12, backgroundColor: '#F2EEE5', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1, borderColor: colors.borderSubtle },
  cutoutImg: { width: '92%', height: '92%' },
  colorDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle },
  itemName: { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: colors.textPrimary },
  itemNameInput: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
    paddingVertical: 1,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 204, 188, 0.7)',
    marginBottom: 2,
  },
  itemSub: { fontFamily: fonts.ui, fontSize: 11.5, color: colors.textSecondary },
  saveRow: { marginTop: 10 },
  btnSave: { backgroundColor: colors.textPrimary, borderRadius: radii.pill, paddingVertical: 14, alignItems: 'center' },
  btnSaveText: { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: colors.textInverse },
  btnSecondaryLink: { alignItems: 'center', paddingVertical: 10, marginTop: 2 },
  btnSecondaryLinkText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.accentPrimaryHover },
});
