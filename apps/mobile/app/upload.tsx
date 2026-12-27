import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CameraViewfinder,
  CameraViewfinderHandle,
} from '../src/components/upload/CameraViewfinder';
import { ExtractedGarmentsView } from '../src/components/upload/ExtractedGarmentsView';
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
import type { GarmentSlot, PhotoCandidate } from '../src/types/models';

const SLOT_CHIPS: ReadonlyArray<{ key: GarmentSlot; label: string }> = [
  { key: 'torso', label: 'Top' },
  { key: 'outer', label: 'Abrigo' },
  { key: 'legs', label: 'Inferior' },
  { key: 'dress', label: 'Vestido' },
  { key: 'shoes', label: 'Calzado' },
  { key: 'bag', label: 'Bolso' },
];

type UploadStage = 'camera' | 'processing' | 'results';

export default function UploadScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addGarmentsFromPhoto, showMessage } = useApp();

  const cameraRef = useRef<CameraViewfinderHandle | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  const wasLiveRef = useRef(false);

  const [stage, setStage] = useState<UploadStage>('camera');
  const [mode, setMode] = useState<'outfit' | 'single'>('outfit');
  const [selectedSlot, setSelectedSlot] = useState<GarmentSlot>('torso');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraLive, setCameraLive] = useState(false);
  const [showPermissionOverlay, setShowPermissionOverlay] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [progressEvent, setProgressEvent] = useState<ExtractionProgressEvent | null>(null);
  const [candidates, setCandidates] = useState<PhotoCandidate[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Stop camera tracks & abort pending analysis on unmount
  useEffect(() => {
    return () => {
      cameraRef.current?.stopCamera();
      abortRef.current?.abort();
    };
  }, []);

  // Auto-open live camera instantly if permission is already granted (like Google Translate)
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let active = true;
    const checkPermission = async () => {
      try {
        if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
        const status = await navigator.permissions.query({
          name: 'camera' as PermissionName,
        });
        if (!active) return;
        if (status.state === 'granted') {
          const result = await cameraRef.current?.startCamera('environment');
          if (!active) return;
          if (result === 'live') {
            setCameraLive(true);
            wasLiveRef.current = true;
            setShowPermissionOverlay(false);
          }
        } else if (status.state === 'denied') {
          setPermissionDenied(true);
          setShowPermissionOverlay(true);
        }
      } catch {
        // Browsers like Safari may not support permissions.query({ name: 'camera' })
      }
    };
    void checkPermission();
    return () => {
      active = false;
    };
  }, []);

  const runExtraction = async (uri: string) => {
    cameraRef.current?.stopCamera();
    setCameraLive(false);
    setPhotoUri(uri);
    setStage('processing');
    setProgressEvent({ phase: 'checking_queue' });
    setCandidates([]);
    setNote(null);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await analyzeOutfitPhoto(uri, 'garment.jpg', {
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
      setNote(res.note);
      setStage('results');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      showMessage('No pudimos analizar la foto. Intenta de nuevo.');
      setStage('camera');
      setPhotoUri(null);
      if (wasLiveRef.current && Platform.OS === 'web') {
        const res = await cameraRef.current?.startCamera(facingMode);
        if (res === 'live') setCameraLive(true);
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setProgressEvent(null);
      }
    }
  };

  const openNativeCameraFallback = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setPermissionDenied(true);
        showMessage('Necesitamos permiso para abrir la cámara');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setShowPermissionOverlay(false);
        await runExtraction(result.assets[0].uri);
      }
    } catch {
      showMessage('No se pudo abrir la cámara en este dispositivo');
    }
  };

  const handleRequestCamera = async () => {
    if (Platform.OS !== 'web') {
      await openNativeCameraFallback();
      return;
    }
    const result = await cameraRef.current?.startCamera(facingMode);
    if (result === 'live') {
      setCameraLive(true);
      wasLiveRef.current = true;
      setPermissionDenied(false);
      setShowPermissionOverlay(false);
    } else if (result === 'denied') {
      setPermissionDenied(true);
      setShowPermissionOverlay(true);
      showMessage('Activa el permiso de cámara o elige de tu galería');
    } else {
      setShowPermissionOverlay(false);
      showMessage('Cámara en vivo no disponible aquí — usa Galería');
    }
  };

  const handlePickGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showMessage('Necesitamos permiso para acceder a tus fotos');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setShowPermissionOverlay(false);
        await runExtraction(result.assets[0].uri);
      }
    } catch {
      showMessage('No se pudo abrir la galería en este dispositivo');
    }
  };

  const triggerFlash = () => {
    flashAnim.setValue(0.82);
    Animated.timing(flashAnim, {
      toValue: 0,
      duration: 210,
      useNativeDriver: true,
    }).start();
  };

  const handleShutter = async () => {
    if (cameraLive && Platform.OS === 'web') {
      const frameDataUrl = cameraRef.current?.captureFrame();
      if (frameDataUrl) {
        triggerFlash();
        await runExtraction(frameDataUrl);
        return;
      }
    }
    await handleRequestCamera();
  };

  const handleFlipCamera = async () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    if (cameraLive && Platform.OS === 'web') {
      const res = await cameraRef.current?.startCamera(nextFacing);
      setCameraLive(res === 'live');
    }
  };

  const handleCancelProcessing = async () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setProgressEvent(null);
    setPhotoUri(null);
    setStage('camera');
    showMessage('Análisis cancelado');
    if (wasLiveRef.current && Platform.OS === 'web') {
      const res = await cameraRef.current?.startCamera(facingMode);
      if (res === 'live') setCameraLive(true);
    }
  };

  const handleRetake = async () => {
    setCandidates([]);
    setNote(null);
    setPhotoUri(null);
    setStage('camera');
    if (wasLiveRef.current && Platform.OS === 'web') {
      const res = await cameraRef.current?.startCamera(facingMode);
      if (res === 'live') {
        setCameraLive(true);
        setShowPermissionOverlay(false);
      }
    }
  };

  const handleToggleCandidate = (idx: number) => {
    setCandidates((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, selected: c.selected === false } : c))
    );
  };

  const handleUpdateCandidateName = (idx: number, nextName: string) => {
    setCandidates((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, name: nextName } : c))
    );
  };

  const handleSave = async (equipImmediately: boolean) => {
    if (!photoUri || !candidates.some((c) => c.selected !== false)) return;
    setSaving(true);
    try {
      await addGarmentsFromPhoto(photoUri, candidates, { equipImmediately });
      router.replace(equipImmediately ? '/(tabs)' : '/(tabs)/closet');
    } finally {
      setSaving(false);
    }
  };

  const webGlass =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        } as unknown as ViewStyle)
      : undefined;

  if (stage === 'results') {
    return (
      <ExtractedGarmentsView
        mode={mode}
        candidates={candidates}
        note={note}
        saving={saving}
        onToggleCandidate={handleToggleCandidate}
        onUpdateName={handleUpdateCandidateName}
        onRetake={() => void handleRetake()}
        onSave={(equip) => void handleSave(equip)}
      />
    );
  }

  if (stage === 'processing') {
    return (
      <View
        style={[
          styles.processingRoot,
          {
            paddingTop: Math.max(16, insets.top + 10),
            paddingBottom: Math.max(24, insets.bottom + 14),
          },
        ]}
      >
        <View style={styles.procHeader}>
          <Text style={styles.procTitle}>Analizando tu look</Text>
          <Pressable
            style={styles.procClose}
            onPress={() => void handleCancelProcessing()}
            accessibilityLabel="Cancelar"
          >
            <Ionicons name="close" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.procScroll} showsVerticalScrollIndicator={false}>
          {photoUri ? (
            <View style={styles.procPreview}>
              <Image source={{ uri: photoUri }} style={styles.procPreviewImg} resizeMode="contain" />
              <PhotoScanOverlay progressEvent={progressEvent} />
            </View>
          ) : null}

          <GarmentExtractionLoader
            mode={mode}
            progressEvent={progressEvent}
            onCancel={() => void handleCancelProcessing()}
          />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.cameraRoot}>
      <CameraViewfinder
        ref={cameraRef}
        mode={mode}
        facingMode={facingMode}
        isLive={cameraLive}
        capturedUri={photoUri}
      />

      {/* Top & bottom soft gradient scrims */}
      <View style={styles.scrimTop} pointerEvents="none" />
      <View style={styles.scrimBottom} pointerEvents="none" />

      {/* Floating top controls */}
      <View style={[styles.topBar, { paddingTop: Math.max(16, insets.top + 10) }]}>
        <View style={[styles.modeSwitch, webGlass]}>
          <Pressable
            style={[styles.modeBtn, mode === 'outfit' && styles.modeBtnActive]}
            onPress={() => setMode('outfit')}
          >
            <Text style={[styles.modeText, mode === 'outfit' && styles.modeTextActive]}>
              Outfit completo
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeBtn, mode === 'single' && styles.modeBtnActive]}
            onPress={() => setMode('single')}
          >
            <Text style={[styles.modeText, mode === 'single' && styles.modeTextActive]}>
              1 Prenda
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.closeBtn, webGlass]}
          onPress={() => {
            cameraRef.current?.stopCamera();
            router.back();
          }}
          accessibilityLabel="Cerrar cámara"
        >
          <Ionicons name="close" size={20} color="#FAF8F5" />
        </Pressable>
      </View>

      {/* Single-garment category pills floating lightly */}
      {mode === 'single' && !showPermissionOverlay && (
        <View style={styles.slotStripWrap}>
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
                  style={[styles.slotChip, webGlass, active && styles.slotChipActive]}
                  onPress={() => setSelectedSlot(s.key)}
                >
                  <Text style={[styles.slotChipText, active && styles.slotChipTextActive]}>
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Spacer pushes native camera controls to bottom */}
      <View style={{ flex: 1 }} pointerEvents="none" />

      {/* Bottom native camera controls */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(26, insets.bottom + 14) }]}>
        <View style={styles.sideControl}>
          <Pressable
            style={({ pressed }) => [styles.sideBtn, webGlass, pressed && styles.sideBtnPressed]}
            onPress={() => void handlePickGallery()}
            accessibilityLabel="Elegir foto de galería"
          >
            <Ionicons name="images-outline" size={21} color="#FAF8F5" />
          </Pressable>
          <Text style={styles.sideLabel}>Galería</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.shutterRing, pressed && styles.shutterPressed]}
          onPress={() => void handleShutter()}
          accessibilityLabel="Tomar foto"
        >
          <View style={styles.shutterCore} />
        </Pressable>

        <View style={styles.sideControl}>
          <Pressable
            style={({ pressed }) => [styles.sideBtn, webGlass, pressed && styles.sideBtnPressed]}
            onPress={() => void handleFlipCamera()}
            accessibilityLabel="Voltear cámara"
          >
            <Ionicons name="camera-reverse-outline" size={21} color="#FAF8F5" />
          </Pressable>
          <Text style={styles.sideLabel}>Voltear</Text>
        </View>
      </View>

      {/* Elegant Google Translate–style Camera Permission Overlay */}
      {showPermissionOverlay && (
        <View style={[styles.permOverlay, webGlass]}>
          <Pressable
            style={[styles.permCloseBtn, { top: Math.max(16, insets.top + 10) }]}
            onPress={() => router.back()}
            accessibilityLabel="Cerrar"
          >
            <Ionicons name="close" size={20} color="#FAF8F5" />
          </Pressable>

          <View style={styles.permIconCircle}>
            <Ionicons name="camera-outline" size={28} color={colors.accentPrimary} />
          </View>
          <Text style={styles.permTitle}>Activa tu cámara</Text>
          <Text style={styles.permDesc}>
            {permissionDenied
              ? 'El navegador bloqueó el acceso. Puedes habilitarla en los ajustes del sitio o elegir una foto de tu galería.'
              : 'Apunta a tu outfit frente al espejo o a una prenda para sumarla directo a tu clóset.'}
          </Text>

          <Pressable
            style={({ pressed }) => [styles.btnAllow, pressed && { opacity: 0.88 }]}
            onPress={() => void handleRequestCamera()}
          >
            <Text style={styles.btnAllowText}>Permitir cámara</Text>
          </Pressable>

          <Pressable
            style={styles.btnPermAlt}
            onPress={() => void handlePickGallery()}
          >
            <Text style={styles.btnPermAltText}>O elegir de mi galería</Text>
          </Pressable>

          <View style={styles.permPrivacyRow}>
            <Ionicons name="lock-closed-outline" size={12} color="rgba(250,248,245,0.65)" />
            <Text style={styles.permPrivacyText}>
              Tu foto original no se guarda · solo tus recortes
            </Text>
          </View>
        </View>
      )}

      {/* Brief capture flash */}
      <Animated.View
        pointerEvents="none"
        style={[styles.flash, { opacity: flashAnim }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cameraRoot: {
    flex: 1,
    backgroundColor: '#121214',
    position: 'relative',
  },
  scrimTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(18, 18, 20, 0.45)',
    zIndex: 2,
  },
  scrimBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 168,
    backgroundColor: 'rgba(18, 18, 20, 0.56)',
    zIndex: 2,
  },
  topBar: {
    position: 'relative',
    zIndex: 10,
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: 'rgba(28, 28, 31, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.16)',
    borderRadius: radii.pill,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  modeBtnActive: {
    backgroundColor: '#FAF8F5',
  },
  modeText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: 'rgba(250, 248, 245, 0.76)',
  },
  modeTextActive: {
    color: '#18181A',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.18)',
    backgroundColor: 'rgba(28, 28, 31, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotStripWrap: {
    position: 'relative',
    zIndex: 10,
    paddingTop: 2,
  },
  slotStrip: {
    paddingHorizontal: 18,
    gap: 7,
  },
  slotChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(28, 28, 31, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.2)',
  },
  slotChipActive: {
    backgroundColor: colors.accentPrimary,
    borderColor: colors.accentPrimary,
  },
  slotChipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: 'rgba(250, 248, 245, 0.86)',
  },
  slotChipTextActive: {
    color: '#FFFFFF',
  },
  bottomBar: {
    position: 'relative',
    zIndex: 10,
    paddingHorizontal: 28,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideControl: {
    width: 60,
    alignItems: 'center',
  },
  sideBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.22)',
    backgroundColor: 'rgba(28, 28, 31, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideBtnPressed: {
    transform: [{ scale: 0.94 }],
    borderColor: colors.accentPrimary,
  },
  sideLabel: {
    fontFamily: fonts.uiMedium,
    fontSize: 10.5,
    color: 'rgba(250, 248, 245, 0.8)',
    marginTop: 6,
  },
  shutterRing: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 3,
    borderColor: '#FAF8F5',
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCore: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    backgroundColor: '#FAF8F5',
  },
  shutterPressed: {
    transform: [{ scale: 0.92 }],
  },
  permOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 25,
    backgroundColor: 'rgba(18, 18, 20, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  permCloseBtn: {
    position: 'absolute',
    right: 18,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(250, 248, 245, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(201, 138, 126, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(201, 138, 126, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  permTitle: {
    fontFamily: fonts.editorial,
    fontSize: 26,
    color: '#FAF8F5',
    marginBottom: 8,
    textAlign: 'center',
  },
  permDesc: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    lineHeight: 20,
    color: 'rgba(250, 248, 245, 0.78)',
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 24,
  },
  btnAllow: {
    minHeight: 50,
    paddingHorizontal: 28,
    borderRadius: radii.pill,
    backgroundColor: '#FAF8F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  btnAllowText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14.5,
    color: '#18181A',
  },
  btnPermAlt: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  btnPermAltText: {
    fontFamily: fonts.uiMedium,
    fontSize: 13,
    color: 'rgba(250, 248, 245, 0.8)',
    textDecorationLine: 'underline',
  },
  permPrivacyRow: {
    position: 'absolute',
    bottom: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  permPrivacyText: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: 'rgba(250, 248, 245, 0.65)',
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FAF8F5',
    zIndex: 40,
  },

  processingRoot: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  procHeader: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  procTitle: {
    fontFamily: fonts.editorial,
    fontSize: 23,
    color: colors.textPrimary,
  },
  procClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  procScroll: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  procPreview: {
    height: 290,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#1F1B18',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    position: 'relative',
  },
  procPreviewImg: {
    width: '100%',
    height: '100%',
  },
});
