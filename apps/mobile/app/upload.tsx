import React from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  CameraPermissionOverlay,
  CameraViewfinder,
  ExtractedGarmentsView,
  GarmentExtractionLoader,
} from '../src/components/upload';
import { useApp } from '../src/context/AppContext';
import { usePhotoUploadFlow } from '../src/hooks';
import { IS_MOBILE_WEB, webBackdropBlur } from '../src/lib/platform';
import { colors, fonts, radii } from '../src/theme/tokens';
import type { GarmentSlot } from '../src/types/models';

const SLOT_CHIPS: ReadonlyArray<{ key: GarmentSlot; label: string }> = [
  { key: 'torso', label: 'Top' },
  { key: 'outer', label: 'Abrigo' },
  { key: 'legs', label: 'Inferior' },
  { key: 'dress', label: 'Vestido' },
  { key: 'shoes', label: 'Calzado' },
  { key: 'bag', label: 'Bolso' },
];

export default function UploadScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addGarmentsFromPhoto, showMessage } = useApp();

  const flow = usePhotoUploadFlow({
    addGarmentsFromPhoto,
    showMessage,
    onSavedRedirect: (equipImmediately) =>
      router.replace(equipImmediately ? '/(tabs)' : '/(tabs)/closet'),
  });

  const webGlass = webBackdropBlur(14);

  if (flow.stage === 'results') {
    return (
      <ExtractedGarmentsView
        mode={flow.mode}
        candidates={flow.candidates}
        note={flow.note}
        saving={flow.saving}
        onToggleCandidate={flow.handleToggleCandidate}
        onUpdateName={flow.handleUpdateCandidateName}
        onRetake={() => void flow.handleRetake()}
        onSave={(equip) => void flow.handleSave(equip)}
      />
    );
  }

  if (flow.stage === 'processing') {
    return (
      <View
        style={[
          styles.processingRoot,
          {
            paddingTop: Math.max(16, insets.top + 10),
            paddingBottom: Math.max(20, insets.bottom + 12),
          },
        ]}
      >
        <View style={styles.procHeader}>
          <Text style={styles.procTitle}>
            {flow.mode === 'single' ? 'Analizando tu prenda' : 'Analizando tu look'}
          </Text>
          <Pressable
            style={styles.procClose}
            onPress={() => void flow.handleCancelProcessing()}
            accessibilityLabel="Cancelar análisis"
          >
            <Ionicons name="close" size={16} color={colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.procScroll} showsVerticalScrollIndicator={false}>
          <GarmentExtractionLoader
            photoUri={flow.photoUri}
            mode={flow.mode}
            slot={flow.selectedSlot}
            progressEvent={flow.progressEvent}
            onCancel={() => void flow.handleCancelProcessing()}
          />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.cameraRoot}>
      <CameraViewfinder
        ref={flow.cameraRef}
        mode={flow.mode}
        facingMode={flow.facingMode}
        isLive={flow.cameraLive}
        capturedUri={flow.photoUri}
        guideLabel={
          IS_MOBILE_WEB
            ? flow.mode === 'outfit'
              ? 'Toca el botón para abrir tu cámara (look completo)'
              : 'Toca el botón para abrir tu cámara (1 prenda)'
            : undefined
        }
      />

      <View style={styles.scrimTop} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="upScrimTop" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#121214" stopOpacity={0.52} />
              <Stop offset="100%" stopColor="#121214" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" fill="url(#upScrimTop)" />
        </Svg>
      </View>
      <View style={styles.scrimBottom} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="upScrimBot" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0%" stopColor="#121214" stopOpacity={0.58} />
              <Stop offset="100%" stopColor="#121214" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" fill="url(#upScrimBot)" />
        </Svg>
      </View>

      <View style={[styles.topBar, { paddingTop: Math.max(16, insets.top + 10) }]}>
        <View style={[styles.modeSwitch, webGlass]}>
          <Pressable
            style={[styles.modeBtn, flow.mode === 'outfit' && styles.modeBtnActive]}
            onPress={() => flow.setMode('outfit')}
          >
            <Text style={[styles.modeText, flow.mode === 'outfit' && styles.modeTextActive]}>
              Outfit completo
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeBtn, flow.mode === 'single' && styles.modeBtnActive]}
            onPress={() => flow.setMode('single')}
          >
            <Text style={[styles.modeText, flow.mode === 'single' && styles.modeTextActive]}>
              1 Prenda
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.closeBtn, webGlass]}
          onPress={() => {
            flow.cameraRef.current?.stopCamera();
            router.back();
          }}
          accessibilityLabel="Cerrar cámara"
        >
          <Ionicons name="close" size={20} color="#FAF8F5" />
        </Pressable>
      </View>

      {flow.mode === 'single' && !flow.showPermissionOverlay && (
        <View style={styles.slotStripWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.slotStrip}
          >
            {SLOT_CHIPS.map((s) => {
              const active = flow.selectedSlot === s.key;
              return (
                <Pressable
                  key={s.key}
                  style={[styles.slotChip, webGlass, active && styles.slotChipActive]}
                  onPress={() => flow.setSelectedSlot(s.key)}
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

      <View style={{ flex: 1 }} pointerEvents="none" />

      <View style={[styles.bottomBar, { paddingBottom: Math.max(26, insets.bottom + 14) }]}>
        <View style={styles.sideControl}>
          <Pressable
            style={({ pressed }) => [styles.sideBtn, webGlass, pressed && styles.sideBtnPressed]}
            onPress={() => void flow.handlePickGallery()}
            accessibilityLabel="Elegir foto de galería"
          >
            <Ionicons name="images-outline" size={21} color="#FAF8F5" />
          </Pressable>
          <Text style={styles.sideLabel}>Galería</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.shutterRing, pressed && styles.shutterPressed]}
          onPress={() => void flow.handleShutter()}
          accessibilityLabel="Tomar foto"
        >
          <View style={styles.shutterCore} />
        </Pressable>

        <View style={styles.sideControl}>
          <Pressable
            style={({ pressed }) => [styles.sideBtn, webGlass, pressed && styles.sideBtnPressed]}
            onPress={() => void flow.handleFlipCamera()}
            accessibilityLabel="Voltear cámara"
          >
            <Ionicons name="camera-reverse-outline" size={21} color="#FAF8F5" />
          </Pressable>
          <Text style={styles.sideLabel}>
            {IS_MOBILE_WEB ? (flow.facingMode === 'user' ? 'Frontal' : 'Trasera') : 'Voltear'}
          </Text>
        </View>
      </View>

      {flow.showPermissionOverlay && (
        <CameraPermissionOverlay
          topInset={insets.top}
          permissionDenied={flow.permissionDenied}
          onClose={() => router.back()}
          onRequestCamera={() => void flow.handleRequestCamera()}
          onPickGallery={() => void flow.handlePickGallery()}
        />
      )}

      <Animated.View
        pointerEvents="none"
        style={[styles.flash, { opacity: flow.flashAnim }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cameraRoot: { flex: 1, backgroundColor: '#121214', position: 'relative' },
  scrimTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 2,
  },
  scrimBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 168,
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
  modeBtn: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: radii.pill },
  modeBtnActive: { backgroundColor: '#FAF8F5' },
  modeText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: 'rgba(250, 248, 245, 0.76)' },
  modeTextActive: { color: '#18181A' },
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
  slotStripWrap: { position: 'relative', zIndex: 10, paddingTop: 2 },
  slotStrip: { paddingHorizontal: 18, gap: 7 },
  slotChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(28, 28, 31, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.2)',
  },
  slotChipActive: { backgroundColor: colors.accentPrimary, borderColor: colors.accentPrimary },
  slotChipText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: 'rgba(250, 248, 245, 0.86)' },
  slotChipTextActive: { color: '#FFFFFF' },
  bottomBar: {
    position: 'relative',
    zIndex: 10,
    paddingHorizontal: 28,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideControl: { width: 60, alignItems: 'center' },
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
  sideBtnPressed: { transform: [{ scale: 0.94 }], borderColor: colors.accentPrimary },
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
  shutterCore: { width: '100%', height: '100%', borderRadius: 32, backgroundColor: '#FAF8F5' },
  shutterPressed: { transform: [{ scale: 0.92 }] },
  flash: { ...StyleSheet.absoluteFillObject, backgroundColor: '#FAF8F5', zIndex: 40 },
  processingRoot: { flex: 1, backgroundColor: colors.bgCanvas },
  procHeader: {
    paddingHorizontal: 22,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  procTitle: { fontFamily: fonts.editorial, fontSize: 25, color: colors.textPrimary },
  procClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.7)',
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  procScroll: { flexGrow: 1, paddingHorizontal: 22, paddingBottom: 20 },
});
