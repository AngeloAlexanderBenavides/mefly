import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import type { ExtractionProgressEvent } from '../../lib/api';
import { IS_WEB, USE_NATIVE_DRIVER } from '../../lib/platform';
import { colors, fonts, radii } from '../../theme/tokens';
import type { GarmentSlot } from '../../types/models';
import { GarmentSlotGlyph } from './GarmentSlotGlyph';
import { PhotoScanOverlay } from './PhotoScanOverlay';

const SINGLE_SLOT_LABELS: Record<GarmentSlot, string> = {
  outer: 'Abrigo',
  torso: 'Top',
  legs: 'Inferior',
  dress: 'Vestido',
  shoes: 'Calzado',
  bag: 'Bolso',
  glasses: 'Gafas',
};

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

  const webBarGradient = IS_WEB
    ? ({
        backgroundImage: 'linear-gradient(90deg, #C98A7E 0%, #A66A5E 100%)',
      } as unknown as ViewStyle)
    : undefined;

  return (
    <View style={styles.root}>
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
          <Animated.View style={[styles.barFill, webBarGradient, { width: barWidth }]}>
            <Animated.View
              style={[styles.barShimmer, { transform: [{ translateX: barShimmerX }] }]}
            />
          </Animated.View>
        </View>

        <View style={styles.milestones}>
          <Text style={[styles.milestone, styles.milestoneActive]}>Lectura</Text>
          <Text style={[styles.milestone, percent >= 35 && styles.milestoneActive]}>
            Separación
          </Text>
          <Text style={[styles.milestone, percent >= 72 && styles.milestoneActive]}>
            Acabado
          </Text>
        </View>
      </View>

      <View style={styles.piecesSection}>
        <Text style={styles.piecesLabel}>
          {mode === 'single' ? 'PIEZA DETECTADA' : 'PIEZAS DETECTADAS'}
        </Text>

        <View style={[styles.piecesRow, mode === 'single' && styles.piecesRowSingle]}>
          {pieces.map((piece, idx) => {
            const revealed = percent >= piece.revealAt;
            return (
              <View
                key={`${piece.key}-${idx}`}
                style={[
                  styles.pieceSlot,
                  mode === 'single' ? styles.pieceSlotSingle : styles.pieceSlotGrid,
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
                    style={[styles.slotShimmer, { transform: [{ translateX: slotShimmerX }] }]}
                  />
                )}
                <View style={[styles.pieceThumb, { opacity: revealed ? 1 : 0.28 }]}>
                  <GarmentSlotGlyph slot={piece.key} />
                </View>
                <Text
                  style={[styles.pieceName, revealed && styles.pieceNameRevealed]}
                  numberOfLines={1}
                >
                  {piece.label}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.editorialWhisper}>
          <Text style={styles.whisperText}>{whisperCopy}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'space-between', gap: 16 },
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
  queueLeft: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
  queueDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accentPrimaryHover },
  queueTitle: { fontFamily: fonts.uiBold, fontSize: 12.5, color: colors.textPrimary, flexShrink: 1 },
  turnBadge: { backgroundColor: colors.textPrimary, borderRadius: radii.pill, paddingHorizontal: 9, paddingVertical: 3 },
  turnText: { fontFamily: fonts.uiBold, fontSize: 10.5, color: colors.surfacePure },
  queueSub: { fontFamily: fonts.uiMedium, fontSize: 11.5, color: colors.textSecondary },
  progressBlock: { paddingHorizontal: 2 },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  stageTitle: { fontFamily: fonts.editorial, fontSize: 20, color: colors.textPrimary, flexShrink: 1 },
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
  milestones: { flexDirection: 'row', justifyContent: 'space-between' },
  milestone: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.textSecondary, opacity: 0.55 },
  milestoneActive: { color: colors.textPrimary, opacity: 1 },
  piecesSection: { gap: 10 },
  piecesLabel: { fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 1.5, color: colors.textSecondary },
  piecesRow: { flexDirection: 'row', gap: 9, marginBottom: 4 },
  piecesRowSingle: { justifyContent: 'center' },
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
  pieceSlotGrid: { flex: 1 },
  pieceSlotSingle: { width: 112 },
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
  pieceName: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.textSecondary },
  pieceNameRevealed: { color: colors.textPrimary },
  editorialWhisper: {
    borderLeftWidth: 2,
    borderLeftColor: colors.accentPrimary,
    paddingLeft: 12,
    paddingVertical: 4,
    minHeight: 38,
    justifyContent: 'center',
  },
  whisperText: { fontFamily: fonts.ui, fontSize: 12.5, lineHeight: 18, color: colors.textSecondary },
});
