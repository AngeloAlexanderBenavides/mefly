import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Path } from 'react-native-svg';
import { normalizeWebPhotoDataUrl } from '../../lib/cardExport';
import { IS_WEB } from '../../lib/platform';
import { colors, fonts, radii } from '../../theme/tokens';

export type CameraStartResult = 'live' | 'denied' | 'unsupported';

export interface CameraViewfinderHandle {
  startCamera: (facing?: 'environment' | 'user') => Promise<CameraStartResult>;
  stopCamera: () => void;
  captureFrame: () => string | null;
}

interface ZoomRange {
  min: number;
  max: number;
  step: number;
}

interface ZoomCapabilities extends MediaTrackCapabilities {
  zoom?: {
    min?: number;
    max?: number;
    step?: number;
  };
}

interface CameraViewfinderProps {
  mode: 'outfit' | 'single';
  facingMode: 'environment' | 'user';
  isLive: boolean;
  capturedUri?: string | null;
  guideLabel?: string;
  hideSilhouette?: boolean;
  onNativeCapture?: (uri: string) => void;
}

function buildBaseVideoConstraints(facing: 'environment' | 'user'): MediaTrackConstraints {
  return {
    facingMode: { ideal: facing },
  };
}

function formatZoomLabel(value: number): string {
  if (value < 0.95) {
    return `${Math.round(value * 10) / 10}×`;
  }
  return `${Math.round(value)}×`;
}

export const CameraViewfinder = forwardRef<CameraViewfinderHandle, CameraViewfinderProps>(
  function CameraViewfinder(
    {
      mode,
      facingMode,
      isLive,
      capturedUri,
      guideLabel,
      hideSilhouette = false,
      onNativeCapture,
    },
    ref
  ) {
    const { width: winW } = useWindowDimensions();
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [zoomRange, setZoomRange] = useState<ZoomRange | null>(null);
    const [activeZoom, setActiveZoom] = useState<number>(1);
    const [streamMatchesViewport, setStreamMatchesViewport] = useState<boolean>(true);

    const stopCamera = useCallback(() => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch {
            // Ignore track teardown errors
          }
        });
        streamRef.current = null;
      }
      if (videoRef.current) {
        try {
          videoRef.current.srcObject = null;
        } catch {
          // Ignore video teardown errors
        }
      }
      setZoomRange(null);
      setStreamMatchesViewport(true);
    }, []);

    const startCamera = useCallback(
      async (facing: 'environment' | 'user' = facingMode): Promise<CameraStartResult> => {
        if (!IS_WEB) return 'unsupported';
        if (
          typeof navigator === 'undefined' ||
          !navigator.mediaDevices ||
          typeof navigator.mediaDevices.getUserMedia !== 'function'
        ) {
          return 'unsupported';
        }
        try {
          stopCamera();
          const baseConstraints = buildBaseVideoConstraints(facing);
          let stream = await navigator.mediaDevices.getUserMedia({
            video: baseConstraints,
            audio: false,
          });

          // Avoid telephoto/macro lenses on multi-camera Android/iOS devices when using rear camera
          let videoTrack = stream.getVideoTracks()[0];
          if (
            facing === 'environment' &&
            videoTrack &&
            /tele|macro/i.test(videoTrack.label || '') &&
            typeof navigator.mediaDevices.enumerateDevices === 'function'
          ) {
            try {
              const devices = await navigator.mediaDevices.enumerateDevices();
              const rearCandidates = devices.filter(
                (d) =>
                  d.kind === 'videoinput' &&
                  d.deviceId &&
                  !/tele|macro|front|user|selfie/i.test(d.label || '') &&
                  /back|rear|environment|wide|camera\s*0/i.test(d.label || '')
              );
              const preferred =
                rearCandidates.find((d) => /wide|0/i.test(d.label || '')) ?? rearCandidates[0];
              if (preferred && preferred.deviceId !== videoTrack.getSettings?.().deviceId) {
                const altStream = await navigator.mediaDevices.getUserMedia({
                  video: {
                    deviceId: { exact: preferred.deviceId },
                  },
                  audio: false,
                });
                stream.getTracks().forEach((t) => {
                  try {
                    t.stop();
                  } catch {
                    // Ignore teardown errors
                  }
                });
                stream = altStream;
                videoTrack = stream.getVideoTracks()[0];
              }
            } catch {
              // Keep the initial working stream if switching lens fails
            }
          }

          streamRef.current = stream;

          // Reset hardware zoom to 1x wide (or sensor minimum if > 1x) when supported
          if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
            try {
              const caps = videoTrack.getCapabilities() as ZoomCapabilities;
              const min = caps.zoom?.min;
              const max = caps.zoom?.max;
              const step = caps.zoom?.step ?? 0.1;
              if (typeof min === 'number' && typeof max === 'number' && max > min) {
                const defaultZoom = Math.max(min, Math.min(1, max));
                setZoomRange({ min, max, step });
                setActiveZoom(defaultZoom);
                await videoTrack
                  .applyConstraints({
                    advanced: [{ zoom: defaultZoom } as MediaTrackConstraintSet],
                  })
                  .catch(() => {});
              } else {
                setZoomRange(null);
              }
            } catch {
              setZoomRange(null);
            }
          } else {
            setZoomRange(null);
          }

          const video = videoRef.current;
          if (video) {
            video.srcObject = stream;
            await video.play().catch(() => {});
          }
          return 'live';
        } catch (err) {
          const name = err instanceof Error ? err.name : '';
          if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
            return 'denied';
          }
          return 'unsupported';
        }
      },
      [facingMode, stopCamera]
    );

    const handleSelectZoom = useCallback(
      (targetZoom: number) => {
        if (!zoomRange) return;
        const clamped = Math.max(zoomRange.min, Math.min(zoomRange.max, targetZoom));
        const videoTrack = streamRef.current?.getVideoTracks()[0];
        if (!videoTrack) return;
        setActiveZoom(clamped);
        void videoTrack
          .applyConstraints({
            advanced: [{ zoom: clamped } as MediaTrackConstraintSet],
          })
          .catch(() => {});
      },
      [zoomRange]
    );

    const handleLoadedMetadata = useCallback(() => {
      const video = videoRef.current;
      if (!video || !video.videoWidth || !video.videoHeight) return;
      if (typeof window === 'undefined') return;
      const streamIsPortrait = video.videoHeight >= video.videoWidth;
      const viewportIsPortrait = window.innerHeight >= window.innerWidth;
      setStreamMatchesViewport(streamIsPortrait === viewportIsPortrait);
    }, []);

    const triggerNativeCameraInput = useCallback(() => {
      if (!IS_WEB || !onNativeCapture || typeof document === 'undefined') return;
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.setAttribute('capture', facingMode === 'user' ? 'user' : 'environment');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      input.style.pointerEvents = 'none';
      input.onchange = () => {
        const file = input.files?.[0];
        if (input.parentNode) input.parentNode.removeChild(input);
        if (!file) return;
        const tempUrl = URL.createObjectURL(file);
        void normalizeWebPhotoDataUrl(tempUrl, 1280)
          .then((dataUrl) => {
            stopCamera();
            onNativeCapture(dataUrl);
          })
          .finally(() => {
            URL.revokeObjectURL(tempUrl);
          });
      };
      document.body.appendChild(input);
      input.click();
    }, [facingMode, onNativeCapture, stopCamera]);

    const captureFrame = useCallback((): string | null => {
      if (!IS_WEB) return null;
      const video = videoRef.current;
      if (!video || !video.videoWidth || !video.videoHeight) return null;
      if (typeof document === 'undefined') return null;

      const maxDim = 1280;
      const srcW = video.videoWidth;
      const srcH = video.videoHeight;
      const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
      const dstW = Math.max(1, Math.round(srcW * scale));
      const dstH = Math.max(1, Math.round(srcH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = dstW;
      canvas.height = dstH;
      try {
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        if (facingMode === 'user') {
          ctx.translate(dstW, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, dstW, dstH);
        return canvas.toDataURL('image/jpeg', 0.88);
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }, [facingMode]);

    useImperativeHandle(
      ref,
      () => ({
        startCamera,
        stopCamera,
        captureFrame,
      }),
      [startCamera, stopCamera, captureFrame]
    );

    useEffect(() => {
      return () => {
        stopCamera();
      };
    }, [stopCamera]);

    const isOutfit = mode === 'outfit';
    const showZoomToggle =
      isLive && !capturedUri && zoomRange !== null && zoomRange.min <= 0.85;
    const showNativeBtn =
      IS_WEB && isLive && !capturedUri && Boolean(onNativeCapture) && winW < 640;
    const ultraWideValue = zoomRange ? zoomRange.min : 0.5;
    const standardValue = zoomRange ? Math.max(zoomRange.min, Math.min(1, zoomRange.max)) : 1;

    return (
      <View style={styles.container}>
        {/* Full-bleed WebRTC live stream when orientations match; contain when mismatched (e.g. desktop preview) */}
        {IS_WEB
          ? React.createElement('video', {
              ref: videoRef,
              autoPlay: true,
              playsInline: true,
              muted: true,
              onLoadedMetadata: handleLoadedMetadata,
              style: {
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: streamMatchesViewport ? 'cover' : 'contain',
                backgroundColor: '#121214',
                transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
                display: isLive && !capturedUri ? 'block' : 'none',
              },
            })
          : null}

        {/* Editorial dark silhouette backdrop when live video is unavailable */}
        {!isLive && !capturedUri && (
          <View style={styles.simulatedScene} pointerEvents="none">
            <Svg width={210} height={360} viewBox="0 0 180 320" fill="none">
              <Circle cx={90} cy={48} r={22} stroke="#FAF8F5" strokeWidth={1.2} strokeOpacity={0.34} />
              <Path
                d="M52 94 L128 94 L138 190 L108 190 L108 112 L72 112 L72 190 L42 190 Z"
                stroke="#FAF8F5"
                strokeWidth={1.2}
                strokeOpacity={0.34}
              />
              <Path
                d="M64 176 L116 176 L128 302 L96 302 L90 225 L84 302 L52 302 Z"
                stroke="#FAF8F5"
                strokeWidth={1.2}
                strokeOpacity={0.34}
              />
            </Svg>
          </View>
        )}

        {/* Captured or gallery-picked photo */}
        {capturedUri ? (
          <Image
            source={{ uri: capturedUri }}
            style={StyleSheet.absoluteFillObject}
            resizeMode="cover"
          />
        ) : null}

        {/* Minimalist framing reticle & dashed garment guide */}
        {!capturedUri && (
          <View style={styles.reticleLayer} pointerEvents="box-none">
            <View
              style={[styles.reticleBox, !isOutfit && styles.reticleBoxSingle]}
              pointerEvents="none"
            >
              <View style={[styles.corner, styles.tl]} />
              <View style={[styles.corner, styles.tr]} />
              <View style={[styles.corner, styles.bl]} />
              <View style={[styles.corner, styles.br]} />

              {!hideSilhouette &&
                (isOutfit ? (
                  <Svg width={120} height={250} viewBox="0 0 120 250" fill="none" style={styles.ghostGuide}>
                    <Circle
                      cx={60}
                      cy={24}
                      r={14}
                      stroke="#FAF8F5"
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                    />
                    <Path
                      d="M32 54 C32 45 88 45 88 54 L94 130 L76 130 L74 235 L46 235 L44 130 L26 130 Z"
                      stroke="#FAF8F5"
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                    />
                  </Svg>
                ) : (
                  <Svg width={132} height={152} viewBox="0 0 130 150" fill="none" style={styles.ghostGuide}>
                    <Path
                      d="M35 28 L52 20 C58 26 72 26 78 20 L95 28 L112 58 L94 68 L86 52 L86 130 L44 130 L44 52 L36 68 L18 58 Z"
                      stroke="#FAF8F5"
                      strokeWidth={1.3}
                      strokeDasharray="4 4"
                    />
                  </Svg>
                ))}
            </View>

            <View style={styles.hintPill} pointerEvents="none">
              <Text style={styles.hintText}>
                {guideLabel ?? (isOutfit ? 'Encuadra tu look completo' : 'Centra una sola prenda')}
              </Text>
            </View>

            {showZoomToggle && (
              <View style={styles.zoomToggle}>
                <Pressable
                  style={[
                    styles.zoomPill,
                    activeZoom <= ultraWideValue + 0.08 && styles.zoomPillActive,
                  ]}
                  onPress={() => handleSelectZoom(ultraWideValue)}
                  accessibilityRole="button"
                  accessibilityLabel="Gran angular"
                >
                  <Text
                    style={[
                      styles.zoomText,
                      activeZoom <= ultraWideValue + 0.08 && styles.zoomTextActive,
                    ]}
                  >
                    {formatZoomLabel(ultraWideValue)}
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.zoomPill,
                    activeZoom > ultraWideValue + 0.08 && styles.zoomPillActive,
                  ]}
                  onPress={() => handleSelectZoom(standardValue)}
                  accessibilityRole="button"
                  accessibilityLabel="Zoom normal"
                >
                  <Text
                    style={[
                      styles.zoomText,
                      activeZoom > ultraWideValue + 0.08 && styles.zoomTextActive,
                    ]}
                  >
                    {formatZoomLabel(standardValue)}
                  </Text>
                </Pressable>
              </View>
            )}

            {showNativeBtn && (
              <Pressable
                style={({ pressed }) => [styles.nativeBtn, pressed && styles.nativeBtnPressed]}
                onPress={triggerNativeCameraInput}
                accessibilityRole="button"
                accessibilityLabel="Usar cámara del teléfono"
              >
                <Ionicons name="camera-outline" size={14} color="#FAF8F5" />
                <Text style={styles.nativeBtnText}>Usar cámara del teléfono</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#121214',
    overflow: 'hidden',
  },
  simulatedScene: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1F1B18',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reticleLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 56,
    paddingBottom: 92,
  },
  reticleBox: {
    width: '100%',
    maxWidth: 268,
    height: 392,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  reticleBoxSingle: {
    maxWidth: 248,
    height: 258,
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: 'rgba(250, 248, 245, 0.72)',
  },
  tl: {
    top: 0,
    left: 0,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderTopLeftRadius: 12,
  },
  tr: {
    top: 0,
    right: 0,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopRightRadius: 12,
  },
  bl: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomLeftRadius: 12,
  },
  br: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderBottomRightRadius: 12,
  },
  ghostGuide: {
    opacity: 0.3,
  },
  hintPill: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(18, 18, 20, 0.54)',
  },
  hintText: {
    fontFamily: fonts.uiMedium,
    fontSize: 12,
    color: 'rgba(250, 248, 245, 0.9)',
  },
  zoomToggle: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 3,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(18, 18, 20, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.18)',
  },
  zoomPill: {
    minWidth: 38,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomPillActive: {
    backgroundColor: '#FAF8F5',
  },
  zoomText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: 'rgba(250, 248, 245, 0.85)',
  },
  zoomTextActive: {
    color: '#18181A',
  },
  nativeBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(28, 28, 31, 0.68)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.22)',
  },
  nativeBtnPressed: {
    opacity: 0.8,
  },
  nativeBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: '#FAF8F5',
  },
});
