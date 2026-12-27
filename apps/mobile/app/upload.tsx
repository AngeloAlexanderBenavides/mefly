import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  GarmentExtractionLoader,
  PhotoScanOverlay,
} from '../src/components/upload/GarmentExtractionLoader';
import { useApp } from '../src/context/AppContext';
import {
  analyzeOutfitPhoto,
  ExtractionProgressEvent,
} from '../src/lib/api';
import { colors, fonts, radii } from '../src/theme/tokens';
import { GarmentSlot, PhotoCandidate } from '../src/types/models';

const SLOT_CHIPS: Array<{ key: GarmentSlot; label: string }> = [
  { key: 'torso', label: 'Top' },
  { key: 'outer', label: 'Abrigo' },
  { key: 'legs', label: 'Inferior' },
  { key: 'dress', label: 'Vestido' },
  { key: 'shoes', label: 'Calzado' },
  { key: 'bag', label: 'Bolso' },
];

export default function UploadScreen() {
  const router = useRouter();
  const { addGarmentsFromPhoto, showMessage } = useApp();

  const [mode, setMode] = useState<'single' | 'outfit'>('outfit');
  const [selectedSlot, setSelectedSlot] = useState<GarmentSlot>('torso');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progressEvent, setProgressEvent] = useState<ExtractionProgressEvent | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [saving, setSaving] = useState(false);
  const [candidates, setCandidates] = useState<PhotoCandidate[]>([]);
  const [provider, setProvider] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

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
        setProvider(null);
        setNote(null);
      }
    } catch {
      showMessage('No se pudo abrir la galería/cámara en este dispositivo');
    }
  };

  const handleAnalyze = async () => {
    if (!photoUri) {
      showMessage('Primero sube o toma una foto');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAnalyzing(true);
    setProgressEvent({ phase: 'checking_queue' });
    setProvider(null);
    setCandidates([]);
    setNote(null);

    try {
      const res = await analyzeOutfitPhoto(photoUri, 'garment.jpg', {
        mode,
        slot: selectedSlot,
        signal: controller.signal,
        onProgress: (ev) => {
          if (abortRef.current === controller) {
            setProgressEvent(ev);
          }
        },
      });
      if (abortRef.current !== controller) return;
      setCandidates(res.candidates);
      setProvider(res.provider);
      setNote(res.note);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      showMessage('Ocurrió un error al procesar la foto');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setAnalyzing(false);
        setProgressEvent(null);
      }
    }
  };

  const handleCancelAnalyze = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setAnalyzing(false);
    setProgressEvent(null);
    showMessage('Análisis cancelado');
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
          <Text style={styles.title}>Agregar prendas</Text>
          <Pressable style={styles.closeBtn} onPress={() => router.back()} accessibilityLabel="Cerrar">
            <Ionicons name="close" size={20} color={colors.textPrimary} />
          </Pressable>
        </View>
        <Text style={styles.sub}>
          {mode === 'outfit'
            ? 'Sube una sola foto con tu look completo y extraemos cada prenda limpia, sin fondo ni cuerpo.'
            : 'Sube una foto de una prenda y quitamos el fondo para dejarla lista en tu armario.'}
        </Text>

        {/* Mode toggle: Outfit completo (default) vs 1 Prenda */}
        <View style={styles.modeSeg}>
          <Pressable
            style={[styles.modeBtn, mode === 'outfit' && styles.modeBtnActive]}
            onPress={() => {
              setMode('outfit');
              setCandidates([]);
              setProvider(null);
            }}
          >
            <Text style={[styles.modeText, mode === 'outfit' && styles.modeTextActive]}>
              Outfit completo
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeBtn, mode === 'single' && styles.modeBtnActive]}
            onPress={() => {
              setMode('single');
              setCandidates([]);
              setProvider(null);
            }}
          >
            <Text style={[styles.modeText, mode === 'single' && styles.modeTextActive]}>
              1 Prenda
            </Text>
          </Pressable>
        </View>

        {mode === 'single' && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.slotStrip}
          >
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

        {/* Real-photo upload area (zero dummy background image) */}
        {!photoUri ? (
          <Pressable style={styles.emptyDropzone} onPress={() => pickImage(false)}>
            <View style={styles.dropIconCircle}>
              <Ionicons name="camera-outline" size={28} color={colors.accentPrimaryHover} />
            </View>
            <Text style={styles.dropTitle}>
              {mode === 'outfit'
                ? 'Sube una foto de cuerpo entero'
                : 'Sube una foto de tu prenda'}
            </Text>
            <Text style={styles.dropSub}>
              {mode === 'outfit'
                ? 'De una sola foto sacamos tu abrigo, top, pantalón, calzado y bolso listos para tu clóset.'
                : 'Quitamos el fondo y la dejamos limpia con luz de estudio para tu armario.'}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.preview}>
            <Image source={{ uri: photoUri }} style={styles.previewImg} resizeMode="contain" />
            {!analyzing && (
              <Pressable
                style={styles.changePill}
                onPress={() => {
                  setPhotoUri(null);
                  setCandidates([]);
                  setProvider(null);
                  setNote(null);
                }}
              >
                <Ionicons name="refresh-outline" size={13} color={colors.textPrimary} />
                <Text style={styles.changePillText}>Cambiar</Text>
              </Pressable>
            )}
            {analyzing && <PhotoScanOverlay progressEvent={progressEvent} />}
          </View>
        )}

        {analyzing ? (
          <GarmentExtractionLoader
            mode={mode}
            progressEvent={progressEvent}
            onCancel={handleCancelAnalyze}
          />
        ) : (
          <>
            <View style={styles.btnRow}>
              <Pressable style={styles.btnOutline} onPress={() => pickImage(false)}>
                <Ionicons name="images-outline" size={16} color={colors.textPrimary} />
                <Text style={styles.btnOutlineText}>Elegir de galería</Text>
              </Pressable>
              <Pressable style={styles.btnOutline} onPress={() => pickImage(true)}>
                <Ionicons name="camera-outline" size={16} color={colors.textPrimary} />
                <Text style={styles.btnOutlineText}>Tomar foto</Text>
              </Pressable>
            </View>

            <View style={styles.privacyPill}>
              <Ionicons name="lock-closed-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.privacyText}>
                Tu foto original no se guarda · solo almacenamos tus prendas recortadas en tu clóset privado.
              </Text>
            </View>

            {photoUri && (
              <Pressable
                style={styles.btnAnalyze}
                onPress={handleAnalyze}
              >
                <Text style={styles.btnAnalyzeText}>
                  {mode === 'outfit'
                    ? 'Sacar todas mis prendas'
                    : 'Limpiar prenda'}
                </Text>
              </Pressable>
            )}
          </>
        )}

        {candidates.length > 0 && (
          <View style={styles.results}>
            <Text style={styles.overline}>
              {`${candidates.length} ${candidates.length === 1 ? 'PRENDA LISTA' : 'PRENDAS LISTAS'} PARA TU CLÓSET`}
            </Text>
            {note ? <Text style={styles.note}>{note}</Text> : null}

            {candidates.map((c, idx) => {
              const checked = c.selected !== false;
              return (
                <Pressable
                  key={`${c.slot}-${idx}`}
                  style={[styles.itemRow, checked && styles.itemRowOn]}
                  onPress={() => toggleCandidate(idx)}
                >
                  <View style={styles.cutoutThumb}>
                    {c.cutout_data_url ? (
                      <Image
                        source={{ uri: c.cutout_data_url }}
                        style={styles.cutoutImg}
                        resizeMode="contain"
                      />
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
                      {c.category} · {c.color} ·{' '}
                      {provider === 'gemini+cf_flux2_tryoff'
                        ? 'Recorte limpio'
                        : c.cutout_data_url
                          ? 'Estudio'
                          : `${Math.round(c.confidence * 100)}%`}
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
              <Pressable
                style={styles.btnSave}
                onPress={() => handleSave(true)}
                disabled={saving}
              >
                <Text style={styles.btnSaveText}>
                  {saving ? 'Guardando…' : 'Guardar y colgar en mi Clóset'}
                </Text>
              </Pressable>
            </View>
            <Pressable
              style={styles.btnSecondaryLink}
              onPress={() => handleSave(false)}
              disabled={saving}
            >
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
  title: { fontFamily: fonts.editorial, fontSize: 25, color: colors.textPrimary },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sub: {
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 6,
    lineHeight: 19,
  },

  modeSeg: {
    flexDirection: 'row',
    backgroundColor: colors.bgSurface,
    borderRadius: radii.pill,
    padding: 4,
    marginTop: 14,
  },
  modeBtn: { flex: 1, paddingVertical: 9, borderRadius: radii.pill, alignItems: 'center' },
  modeBtnActive: { backgroundColor: colors.textPrimary },
  modeText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  modeTextActive: { color: colors.textInverse },

  slotStrip: { paddingVertical: 10, gap: 7 },
  slotChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  slotChipActive: { backgroundColor: colors.accentPrimary, borderColor: colors.accentPrimary },
  slotChipText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },
  slotChipTextActive: { color: '#FFFFFF' },

  emptyDropzone: {
    marginTop: 12,
    minHeight: 240,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingVertical: 28,
    gap: 10,
  },
  dropIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  dropTitle: {
    fontFamily: fonts.editorial,
    fontSize: 21,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  dropSub: {
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },

  preview: {
    height: 300,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    marginTop: 12,
    position: 'relative',
  },
  previewImg: { width: '100%', height: '100%' },
  changePill: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  changePillText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.textPrimary,
  },
  scanOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(24, 24, 26, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 10,
  },
  scanText: {
    color: '#FFFFFF',
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    textAlign: 'center',
  },

  btnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  privacyPill: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  privacyText: {
    flex: 1,
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textSecondary,
  },
  btnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfacePure,
    borderRadius: radii.pill,
    paddingVertical: 12,
  },
  btnOutlineText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textPrimary },

  btnAnalyze: {
    marginTop: 10,
    backgroundColor: colors.accentPrimary,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#C98A7E',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  btnAnalyzeText: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.surfacePure },

  results: { marginTop: 18 },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.4,
    color: colors.success,
    marginBottom: 4,
  },
  note: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
    marginBottom: 10,
    lineHeight: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
  },
  itemRowOn: { borderColor: colors.accentPrimary },
  cutoutThumb: {
    width: 54,
    height: 54,
    borderRadius: 12,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  cutoutImg: { width: '92%', height: '92%' },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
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
  btnSave: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnSaveText: { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: colors.textInverse },
  btnSecondaryLink: { alignItems: 'center', paddingVertical: 10, marginTop: 2 },
  btnSecondaryLinkText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.accentPrimaryHover,
  },
});
