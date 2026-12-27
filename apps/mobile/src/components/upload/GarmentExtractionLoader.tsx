import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { ExtractionProgressEvent } from '../../lib/api';
import { USE_NATIVE_DRIVER } from '../../lib/platform';
import { colors, fonts, radii } from '../../theme/tokens';
import type { GarmentSlot } from '../../types/models';

const SINGLE_SLOT_LABELS: Record<GarmentSlot, string> = {
  outer: 'Abrigo',
  torso: 'Top',
  legs: 'Inferior',
  dress: 'Vestido',
  shoes: 'Calzado',
  bag: 'Bolso',
  glasses: 'Gafas',
};

interface PhotoScanOverlayProps {
  progressEvent: ExtractionProgressEvent | null;
  statusLabel?: string;
}

export function PhotoScanOverlay({
  progressEvent,
  statusLabel,
}: PhotoScanOverlayProps) {
  const sweepAnim = useRef(new Animated.Value(0)).current;
  const dotAnim = useRef(new Animated.Value(0)).current;
  const [height, setHeight] = useState(324);

  useEffect(() => {
    const sweepLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweepAnim, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(sweepAnim, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    const dotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(dotAnim, {
          toValue: 0,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    sweepLoop.start();
    dotLoop.start();
    return () => {
      sweepLoop.stop();
      dotLoop.stop();
    };
  }, [sweepAnim, dotAnim]);

  const translateY = sweepAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-height * 0.85, height * 0.85],
  });

  const dotScale = dotAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.25],
  });

  const dotOpacity = dotAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  const pillText = useMemo(() => {
    if (progressEvent?.phase === 'queued') {
      return `En fila · turno #${progressEvent.queuePosition ?? 2}`;
    }
    if (progressEvent?.phase === 'retrying') {
      return `Reintentando en ${progressEvent.countdownSeconds ?? 3}s…`;
    }
    return statusLabel ?? 'Observando tu look...';
  }, [progressEvent, statusLabel]);

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View
      style={styles.scanOverlay}
      pointerEvents="none"
      onLayout={(e) => {
        const h = e.nativeEvent.layout.height;
        if (h > 40) setHeight(h);
      }}
    >
      {/* Subtle editorial focus corners */}
      <View style={styles.focusFrame}>
        <View style={[styles.focusCorner, styles.cornerTL]} />
        <View style={[styles.focusCorner, styles.cornerTR]} />
        <View style={[styles.focusCorner, styles.cornerBL]} />
        <View style={[styles.focusCorner, styles.cornerBR]} />
      </View>

      {/* Soft editorial light veil sweeping gently */}
      <Animated.View
        style={[
          styles.lightVeil,
          { transform: [{ translateY }] },
        ]}
      >
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="meFlyVeilGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FAF8F5" stopOpacity={0} />
              <Stop offset="35%" stopColor="#FAF8F5" stopOpacity={0.06} />
              <Stop offset="50%" stopColor="#C98A7E" stopOpacity={0.26} />
              <Stop offset="65%" stopColor="#FAF8F5" stopOpacity={0.06} />
              <Stop offset="100%" stopColor="#FAF8F5" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#meFlyVeilGrad)" />
        </Svg>
      </Animated.View>

      {/* Floating frosted bottom pill */}
      <View style={[styles.photoPill, webBlurStyle]}>
        <Animated.View
          style={[
            styles.pulseDot,
            { opacity: dotOpacity, transform: [{ scale: dotScale }] },
          ]}
        />
        <Text style={styles.photoPillText} numberOfLines={1}>
          {pillText}
        </Text>
      </View>
    </View>
  );
}

function PieceThumbSvg({ slot }: { slot: GarmentSlot }) {
  if (slot === 'outer') {
    return (
      <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
        <Path d="M6 6 L30 6 L33 32 L23 32 L23 13 L13 13 L13 32 L3 32 Z" fill="#9BB0C1" />
      </Svg>
    );
  }
  if (slot === 'torso') {
    return (
      <Svg width={26} height={30} viewBox="0 0 34 38" fill="none">
        <Path
          d="M7 6 L13 6 C15 11 19 11 21 6 L27 6 L28 32 L6 32 Z"
          fill="#EFEAE2"
          stroke="#D8CCBC"
          strokeWidth={1.2}
        />
      </Svg>
    );
  }
  if (slot === 'legs') {
    return (
      <Svg width={26} height={30} viewBox="0 0 34 38" fill="none">
        <Path d="M8 4 L26 4 L29 34 L19 34 L17 17 L15 34 L5 34 Z" fill="#AFC4D6" />
      </Svg>
    );
  }
  if (slot === 'dress') {
    return (
      <Svg width={26} height={30} viewBox="0 0 34 38" fill="none">
        <Path
          d="M11 5 L15 5 C16 9 18 9 19 5 L23 5 L22 14 L29 33 L5 33 L12 14 Z"
          fill="#D8B8AE"
        />
      </Svg>
    );
  }
  if (slot === 'bag') {
    return (
      <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
        <Path
          d="M13 13 C13 6 23 6 23 13"
          stroke="#9E8B78"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Rect x={7} y={13} width={22} height={19} rx={4} fill="#C8B5A2" />
      </Svg>
    );
  }
  if (slot === 'glasses') {
    return (
      <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
        <Rect
          x={3}
          y={14}
          width={12}
          height={9}
          rx={3.5}
          fill="#EFEAE2"
          stroke="#625E5A"
          strokeWidth={1.6}
        />
        <Rect
          x={21}
          y={14}
          width={12}
          height={9}
          rx={3.5}
          fill="#EFEAE2"
          stroke="#625E5A"
          strokeWidth={1.6}
        />
        <Path d="M15 18 H21" stroke="#625E5A" strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={28} height={30} viewBox="0 0 36 38" fill="none">
      <Rect
        x={4}
        y={17}
        width={12}
        height={6.5}
        rx={3}
        fill="#FFFFFF"
        stroke="#B8ADA0"
        strokeWidth={1.2}
      />
      <Rect
        x={20}
        y={17}
        width={12}
        height={6.5}
        rx={3}
        fill="#FFFFFF"
        stroke="#B8ADA0"
        strokeWidth={1.2}
      />
    </Svg>
  );
}

interface PieceDescriptor {
  key: GarmentSlot;
  label: string;
  revealAt: number;
}

interface GarmentExtractionLoaderProps {
  photoUri?: string | null;
  mode: 'outfit' | 'single';
  slot?: GarmentSlot;
  progressEvent: ExtractionProgressEvent | null;
  onCancel?: () => void;
}

export function GarmentExtractionLoader({
  photoUri,
  mode,
  slot = 'torso',
  progressEvent,
}: GarmentExtractionLoaderProps) {
  const [percent, setPercent] = useState(4);
  const [trackWidth, setTrackWidth] = useState(320);
  const [slotWidth, setSlotWidth] = useState(82);

  const progressAnim = useRef(new Animated.Value(4)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const dotPulseAnim = useRef(new Animated.Value(0.55)).current;

  const isWaitingQueue =
    progressEvent?.phase === 'queued' || progressEvent?.phase === 'retrying';

  // Smooth continuous progress (pauses while waiting in queue/retry)
  useEffect(() => {
    const timer = setInterval(() => {
      setPercent((prev) => {
        if (isWaitingQueue) return prev;
        if (prev >= 95) return 95;
        const step =
          prev < 35 ? 2.2 : prev < 72 ? 1.4 : prev < 88 ? 0.65 : 0.18;
        return Math.min(95, Math.round((prev + step) * 100) / 100);
      });
    }, 240);
    return () => clearInterval(timer);
  }, [isWaitingQueue]);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: percent,
      duration: 220,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
  }, [percent, progressAnim]);

  useEffect(() => {
    const shimmerLoop = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );
    const dotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulseAnim, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(dotPulseAnim, {
          toValue: 0.55,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    shimmerLoop.start();
    dotLoop.start();
    return () => {
      shimmerLoop.stop();
      dotLoop.stop();
    };
  }, [shimmerAnim, dotPulseAnim]);

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const barShimmerX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-110, Math.max(200, trackWidth + 40)],
  });

  const slotShimmerX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-slotWidth, slotWidth * 1.4],
  });

  const pillLabel =
    percent < 35
      ? mode === 'single'
        ? 'Observando tu prenda...'
        : 'Observando tu look...'
      : percent < 72
        ? mode === 'single'
          ? 'Aislando tu prenda...'
          : 'Separando prendas...'
        : 'Últimos detalles...';

  const stageTitle =
    percent < 35
      ? 'Leyendo proporciones'
      : percent < 72
        ? mode === 'single'
          ? 'Aislando la silueta'
          : 'Aislando cada pieza'
        : 'Puliendo los bordes';

  const whisperCopy = isWaitingQueue
    ? 'Tu turno está reservado — no hace falta volver a subir tu foto.'
    : percent < 35
      ? 'Cada prenda quedará limpia y sin fondo, lista para combinar en tu clóset.'
      : percent < 72
        ? 'Luego podrás editar su nombre o color con un solo toque.'
        : 'Tu foto original nunca se guarda — solo conservamos tus prendas recortadas.';

  const pieces: ReadonlyArray<PieceDescriptor> = useMemo(() => {
    if (mode === 'single') {
      return [
        {
          key: slot,
          label: SINGLE_SLOT_LABELS[slot] ?? 'Prenda',
          revealAt: 38,
        },
      ];
    }
    return [
      { key: 'outer', label: 'Capa', revealAt: 18 },
      { key: 'torso', label: 'Top', revealAt: 45 },
      { key: 'legs', label: 'Inferior', revealAt: 65 },
      { key: 'shoes', label: 'Calzado', revealAt: 86 },
    ];
  }, [mode, slot]);

  const webBarGradient =
    Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(90deg, #C98A7E 0%, #A66A5E 100%)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View style={styles.root}>
      {/* 1. Photo protagonist stage with serene light veil */}
      {photoUri ? (
        <View style={styles.photoStage}>
          <Image
            source={{ uri: photoUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
          <PhotoScanOverlay
            progressEvent={progressEvent}
            statusLabel={pillLabel}
          />
        </View>
      ) : null}

      {/* 2. Compact queue / retry strip (only when waiting in line) */}
      {isWaitingQueue && (
        <View style={styles.queueStrip}>
          <View style={styles.queueHead}>
            <View style={styles.queueLeft}>
              <Animated.View
                style={[styles.queueDot, { opacity: dotPulseAnim }]}
              />
              <Text style={styles.queueTitle} numberOfLines={1}>
                {progressEvent?.phase === 'retrying'
                  ? 'Alta demanda · en espera'
                  : 'Turno en el estudio IA'}
              </Text>
            </View>
            <View style={styles.turnBadge}>
              <Text style={styles.turnText}>
                {`Turno #${progressEvent?.queuePosition ?? 2}`}
              </Text>
            </View>
          </View>
          <Text style={styles.queueSub}>
            {progressEvent?.phase === 'retrying'
              ? `Reintentando automáticamente en ${progressEvent.countdownSeconds ?? 3}s… (${progressEvent.retryAttempt ?? 1}/${progressEvent.maxRetries ?? 3})`
              : `Espera estimada: ~${progressEvent?.estimatedWaitSeconds ?? 8}s · tu foto está segura.`}
          </Text>
        </View>
      )}

      {/* 3. Serene continuous progress block directly on canvas */}
      <View style={styles.progressBlock}>
        <View style={styles.progressTop}>
          <Text style={styles.stageTitle} numberOfLines={1}>
            {stageTitle}
          </Text>
          <Text style={styles.stagePercent}>{`${Math.round(percent)}%`}</Text>
        </View>

        <View
          style={styles.barTrack}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 40) setTrackWidth(w);
          }}
        >
          <Animated.View
            style={[
              styles.barFill,
              webBarGradient,
              { width: barWidth },
            ]}
          >
            <Animated.View
              style={[
                styles.barShimmer,
                { transform: [{ translateX: barShimmerX }] },
              ]}
            />
          </Animated.View>
        </View>

        <View style={styles.milestones}>
          <Text style={[styles.milestone, styles.milestoneActive]}>
            Lectura
          </Text>
          <Text
            style={[
              styles.milestone,
              percent >= 35 && styles.milestoneActive,
            ]}
          >
            Separación
          </Text>
          <Text
            style={[
              styles.milestone,
              percent >= 72 && styles.milestoneActive,
            ]}
          >
            Acabado
          </Text>
        </View>
      </View>

      {/* 4. Progressive piece cards */}
      <View style={styles.piecesSection}>
        <Text style={styles.piecesLabel}>
          {mode === 'single' ? 'PIEZA DETECTADA' : 'PIEZAS DETECTADAS'}
        </Text>

        <View
          style={[
            styles.piecesRow,
            mode === 'single' && styles.piecesRowSingle,
          ]}
        >
          {pieces.map((piece, idx) => {
            const revealed = percent >= piece.revealAt;
            return (
              <View
                key={`${piece.key}-${idx}`}
                style={[
                  styles.pieceSlot,
                  mode === 'single'
                    ? styles.pieceSlotSingle
                    : styles.pieceSlotGrid,
                  revealed && styles.pieceSlotRevealed,
                ]}
                onLayout={
                  idx === 0
                    ? (e) => {
                        const w = e.nativeEvent.layout.width;
                        if (w > 24) setSlotWidth(w);
                      }
                    : undefined
                }
              >
                {!revealed && (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.slotShimmer,
                      { transform: [{ translateX: slotShimmerX }] },
                    ]}
                  />
                )}
                <View
                  style={[
                    styles.pieceThumb,
                    { opacity: revealed ? 1 : 0.28 },
                  ]}
                >
                  <PieceThumbSvg slot={piece.key} />
                </View>
                <Text
                  style={[
                    styles.pieceName,
                    revealed && styles.pieceNameRevealed,
                  ]}
                  numberOfLines={1}
                >
                  {piece.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* 5. Editorial whisper */}
        <View style={styles.editorialWhisper}>
          <Text style={styles.whisperText}>{whisperCopy}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 16,
  },

  /* Photo stage */
  photoStage: {
    position: 'relative',
    width: '100%',
    height: 324,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#E8E0D5',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.75)',
    shadowColor: '#18181A',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 14,
  },
  focusFrame: {
    position: 'absolute',
    top: 16,
    right: 16,
    bottom: 16,
    left: 16,
  },
  focusCorner: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderColor: 'rgba(250, 248, 245, 0.75)',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderTopLeftRadius: 6,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderTopRightRadius: 6,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderBottomLeftRadius: 6,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomRightRadius: 6,
  },
  lightVeil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  photoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(250, 248, 245, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.65)',
    borderRadius: radii.pill,
    paddingHorizontal: 15,
    paddingVertical: 7,
    maxWidth: '88%',
    shadowColor: '#18181A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accentPrimary,
  },
  photoPillText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },

  /* Compact queue strip */
  queueStrip: {
    backgroundColor: '#F3E5E1',
    borderWidth: 1,
    borderColor: 'rgba(201, 138, 126, 0.55)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
  },
  queueHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  queueLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  queueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accentPrimaryHover,
  },
  queueTitle: {
    fontFamily: fonts.uiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  turnBadge: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  turnText: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    color: colors.surfacePure,
  },
  queueSub: {
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    color: colors.textSecondary,
  },

  /* Serene progress block */
  progressBlock: {
    paddingHorizontal: 2,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  stageTitle: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  stagePercent: {
    fontFamily: fonts.uiBold,
    fontSize: 13,
    color: colors.accentPrimaryHover,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    width: '100%',
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
    overflow: 'hidden',
    marginBottom: 10,
  },
  barFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.accentPrimary,
    overflow: 'hidden',
    position: 'relative',
  },
  barShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 96,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  milestones: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  milestone: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
    opacity: 0.55,
  },
  milestoneActive: {
    color: colors.textPrimary,
    opacity: 1,
  },

  /* Progressive piece cards */
  piecesSection: {
    gap: 10,
  },
  piecesLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.5,
    color: colors.textSecondary,
  },
  piecesRow: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 4,
  },
  piecesRowSingle: {
    justifyContent: 'center',
  },
  pieceSlot: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.55)',
    borderRadius: 16,
    paddingTop: 12,
    paddingBottom: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  pieceSlotGrid: {
    flex: 1,
  },
  pieceSlotSingle: {
    width: 112,
  },
  pieceSlotRevealed: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.accentPrimary,
    shadowColor: '#C98A7E',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
    transform: [{ translateY: -2 }],
  },
  slotShimmer: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    left: 0,
    width: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.36)',
    transform: [{ skewX: '-16deg' }],
  },
  pieceThumb: {
    width: 44,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieceName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  pieceNameRevealed: {
    color: colors.textPrimary,
  },

  /* Editorial whisper */
  editorialWhisper: {
    borderLeftWidth: 2,
    borderLeftColor: colors.accentPrimary,
    paddingLeft: 12,
    paddingVertical: 4,
    minHeight: 38,
    justifyContent: 'center',
  },
  whisperText: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textSecondary,
  },
});
