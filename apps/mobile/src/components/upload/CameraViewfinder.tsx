import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fonts, radii } from '../../theme/tokens';

export type CameraStartResult = 'live' | 'denied' | 'unsupported';

export interface CameraViewfinderHandle {
  startCamera: (facing?: 'environment' | 'user') => Promise<CameraStartResult>;
  stopCamera: () => void;
  captureFrame: () => string | null;
}

interface CameraViewfinderProps {
  mode: 'outfit' | 'single';
  facingMode: 'environment' | 'user';
  isLive: boolean;
  capturedUri?: string | null;
  guideLabel?: string;
  hideSilhouette?: boolean;
}

export const CameraViewfinder = forwardRef<CameraViewfinderHandle, CameraViewfinderProps>(
  function CameraViewfinder(
    { mode, facingMode, isLive, capturedUri, guideLabel, hideSilhouette = false },
    ref
  ) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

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
    }, []);

    const startCamera = useCallback(
      async (facing: 'environment' | 'user' = facingMode): Promise<CameraStartResult> => {
        if (Platform.OS !== 'web') return 'unsupported';
        if (
          typeof navigator === 'undefined' ||
          !navigator.mediaDevices ||
          typeof navigator.mediaDevices.getUserMedia !== 'function'
        ) {
          return 'unsupported';
        }
        try {
          stopCamera();
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facing },
              width: { ideal: 1280 },
              height: { ideal: 1920 },
            },
            audio: false,
          });
          streamRef.current = stream;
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

    const captureFrame = useCallback((): string | null => {
      if (Platform.OS !== 'web') return null;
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
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      if (facingMode === 'user') {
        ctx.translate(dstW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, dstW, dstH);
      return canvas.toDataURL('image/jpeg', 0.88);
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

    return (
      <View style={styles.container}>
        {/* Full-bleed WebRTC live video stream (Web + iOS Safari compatible) */}
        {Platform.OS === 'web'
          ? React.createElement('video', {
              ref: videoRef,
              autoPlay: true,
              playsInline: true,
              muted: true,
              style: {
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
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
          <Image source={{ uri: capturedUri }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
        ) : null}

        {/* Minimalist framing reticle & dashed garment guide */}
        {!capturedUri && (
          <View style={styles.reticleLayer} pointerEvents="none">
            <View style={[styles.reticleBox, !isOutfit && styles.reticleBoxSingle]}>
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

            <View style={styles.hintPill}>
              <Text style={styles.hintText}>
                {guideLabel ?? (isOutfit ? 'Encuadra tu look completo' : 'Centra una sola prenda')}
              </Text>
            </View>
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
});
