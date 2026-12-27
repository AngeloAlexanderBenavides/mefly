import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  CameraViewfinder,
  CameraViewfinderHandle,
} from '../upload/CameraViewfinder';
import { MobileCaptureStudio } from '../upload/MobileCaptureStudio';
import { normalizeWebPhotoDataUrl } from '../../lib/cardExport';
import { IS_MOBILE_WEB, USE_NATIVE_DRIVER, webBackdropBlur } from '../../lib/platform';
import { openWebNativeCamera } from '../../lib/webCamera';
import { colors, fonts, radii } from '../../theme/tokens';

interface QuickLookCameraModalProps {
  visible: boolean;
  onCapture: (uri: string) => void;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export function QuickLookCameraModal({
  visible,
  onCapture,
  onClose,
  onNotify,
}: QuickLookCameraModalProps) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraViewfinderHandle | null>(null);
  const flashAnim = useRef(new Animated.Value(0)).current;

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraLive, setCameraLive] = useState(false);
  const [showPermissionOverlay, setShowPermissionOverlay] = useState(!IS_MOBILE_WEB);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Stop live stream whenever modal closes or unmounts
  useEffect(() => {
    if (!visible) {
      cameraRef.current?.stopCamera();
      setCameraLive(false);
      return;
    }

    if (IS_MOBILE_WEB) {
      setShowPermissionOverlay(false);
      return;
    }

    if (Platform.OS !== 'web') {
      setShowPermissionOverlay(true);
      return;
    }

    let active = true;
    const autoStartIfGranted = async () => {
      try {
        if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
        const status = await navigator.permissions.query({
          name: 'camera' as PermissionName,
        });
        if (!active) return;
        if (status.state === 'granted') {
          const result = await cameraRef.current?.startCamera('user');
          if (!active) return;
          if (result === 'live') {
            setFacingMode('user');
            setCameraLive(true);
            setShowPermissionOverlay(false);
            setPermissionDenied(false);
          }
        } else if (status.state === 'denied') {
          setPermissionDenied(true);
          setShowPermissionOverlay(true);
        }
      } catch {
        // Safari may not support permissions.query({ name: 'camera' })
      }
    };
    void autoStartIfGranted();

    return () => {
      active = false;
      cameraRef.current?.stopCamera();
    };
  }, [visible]);

  const handleClose = () => {
    cameraRef.current?.stopCamera();
    setCameraLive(false);
    onClose();
  };

  const triggerFlash = () => {
    flashAnim.setValue(0.8);
    Animated.timing(flashAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const openNativeCamera = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setPermissionDenied(true);
        onNotify?.('Necesitamos permiso para abrir la cámara');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        onCapture(res.assets[0].uri);
        handleClose();
      }
    } catch {
      onNotify?.('No se pudo abrir la cámara en este dispositivo');
    }
  };

  const handleRequestCamera = async () => {
    if (IS_MOBILE_WEB) {
      openWebNativeCamera(facingMode, (uri) => {
        onCapture(uri);
        onClose();
      });
      return;
    }
    if (Platform.OS !== 'web') {
      await openNativeCamera();
      return;
    }
    const result = await cameraRef.current?.startCamera(facingMode);
    if (result === 'live') {
      setCameraLive(true);
      setPermissionDenied(false);
      setShowPermissionOverlay(false);
    } else if (result === 'denied') {
      setPermissionDenied(true);
      setShowPermissionOverlay(true);
      onNotify?.('Activa el permiso de cámara o elige de tu galería');
    } else {
      setShowPermissionOverlay(false);
      onNotify?.('Cámara en vivo no disponible aquí — usa Galería');
    }
  };

  const handlePickGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        onNotify?.('Necesitamos permiso para acceder a tus fotos');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        cameraRef.current?.stopCamera();
        setCameraLive(false);
        const safeUri = await normalizeWebPhotoDataUrl(res.assets[0].uri, 1280);
        onCapture(safeUri);
        onClose();
      }
    } catch {
      onNotify?.('No se pudo abrir la galería en este dispositivo');
    }
  };

  const handleShutter = async () => {
    if (IS_MOBILE_WEB) {
      openWebNativeCamera(facingMode, (uri) => {
        onCapture(uri);
        onClose();
      });
      return;
    }
    if (cameraLive && Platform.OS === 'web') {
      const frame = cameraRef.current?.captureFrame();
      if (frame) {
        triggerFlash();
        cameraRef.current?.stopCamera();
        setCameraLive(false);
        setTimeout(() => {
          onCapture(frame);
          onClose();
        }, 120);
        return;
      }
    }
    await handleRequestCamera();
  };

  const handleFlip = async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    if (IS_MOBILE_WEB) {
      onNotify?.(nextFacing === 'user' ? 'Cámara frontal lista' : 'Cámara trasera lista');
      return;
    }
    if (cameraLive && Platform.OS === 'web') {
      const res = await cameraRef.current?.startCamera(nextFacing);
      setCameraLive(res === 'live');
    }
  };

  const webGlass = webBackdropBlur(14);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.root}>
        {IS_MOBILE_WEB ? (
          <>
            <View style={[styles.topBar, { paddingTop: Math.max(16, insets.top + 10) }]}>
              <View style={[styles.titlePill, webGlass]}>
                <Ionicons name="sparkles-outline" size={13} color={colors.accentPrimary} />
                <Text style={styles.titlePillText}>Foto de portada</Text>
              </View>
              <Pressable
                style={[styles.closeBtn, webGlass]}
                onPress={handleClose}
                accessibilityLabel="Cerrar cámara"
              >
                <Ionicons name="close" size={20} color="#FAF8F5" />
              </Pressable>
            </View>

            <MobileCaptureStudio
              variant="look"
              facingMode={facingMode}
              onOpenCamera={() =>
                openWebNativeCamera(
                  facingMode,
                  (uri) => {
                    onCapture(uri);
                    onClose();
                  },
                  { maxDim: 1280, quality: 0.88, onError: onNotify }
                )
              }
              onPickGallery={() => void handlePickGallery()}
              onSelectFacing={(f) => setFacingMode(f)}
            />
          </>
        ) : (
          <>
            <CameraViewfinder
              ref={cameraRef}
              mode="outfit"
              facingMode={facingMode}
              isLive={cameraLive}
              hideSilhouette
              guideLabel="Encuadra tu look para la portada"
            />

            <View style={styles.scrimTop} pointerEvents="none">
              <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="qlScrimTop" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#121214" stopOpacity={0.52} />
                    <Stop offset="100%" stopColor="#121214" stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width="100%" height="100%" fill="url(#qlScrimTop)" />
              </Svg>
            </View>
            <View style={styles.scrimBottom} pointerEvents="none">
              <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="qlScrimBot" x1="0" y1="1" x2="0" y2="0">
                    <Stop offset="0%" stopColor="#121214" stopOpacity={0.58} />
                    <Stop offset="100%" stopColor="#121214" stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width="100%" height="100%" fill="url(#qlScrimBot)" />
              </Svg>
            </View>

            {/* Top bar */}
            <View style={[styles.topBar, { paddingTop: Math.max(16, insets.top + 10) }]}>
              <View style={[styles.titlePill, webGlass]}>
                <Ionicons name="sparkles-outline" size={13} color={colors.accentPrimary} />
                <Text style={styles.titlePillText}>Foto de portada</Text>
              </View>
              <Pressable
                style={[styles.closeBtn, webGlass]}
                onPress={handleClose}
                accessibilityLabel="Cerrar cámara"
              >
                <Ionicons name="close" size={20} color="#FAF8F5" />
              </Pressable>
            </View>

            <View style={{ flex: 1 }} pointerEvents="none" />

            {/* Bottom camera controls */}
            <View style={[styles.bottomBar, { paddingBottom: Math.max(26, insets.bottom + 14) }]}>
              <View style={styles.sideControl}>
                <Pressable
                  style={({ pressed }) => [styles.sideBtn, webGlass, pressed && styles.pressed]}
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
                accessibilityLabel="Tomar foto de portada"
              >
                <View style={styles.shutterCore} />
              </Pressable>

              <View style={styles.sideControl}>
                <Pressable
                  style={({ pressed }) => [styles.sideBtn, webGlass, pressed && styles.pressed]}
                  onPress={() => void handleFlip()}
                  accessibilityLabel="Voltear cámara"
                >
                  <Ionicons name="camera-reverse-outline" size={21} color="#FAF8F5" />
                </Pressable>
                <Text style={styles.sideLabel}>Voltear</Text>
              </View>
            </View>

            {/* Clean permission overlay */}
            {showPermissionOverlay && (
              <View style={[styles.permOverlay, webGlass]}>
                <Pressable
                  style={[styles.permCloseBtn, { top: Math.max(16, insets.top + 10) }]}
                  onPress={handleClose}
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
                    : 'Toma tu selfie o foto en el espejo para ponerla directo en tu portada — sin escaneo ni espera.'}
                </Text>

                <Pressable
                  style={({ pressed }) => [styles.btnAllow, pressed && { opacity: 0.88 }]}
                  onPress={() => void handleRequestCamera()}
                >
                  <Text style={styles.btnAllowText}>Permitir cámara</Text>
                </Pressable>

                <Pressable style={styles.btnPermAlt} onPress={() => void handlePickGallery()}>
                  <Text style={styles.btnPermAltText}>O elegir de mi galería</Text>
                </Pressable>
              </View>
            )}

            <Animated.View pointerEvents="none" style={[styles.flash, { opacity: flashAnim }]} />
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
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
  },
  titlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(28, 28, 31, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.16)',
  },
  titlePillText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: '#FAF8F5',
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
  pressed: {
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
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FAF8F5',
    zIndex: 40,
  },
});
