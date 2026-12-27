import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ExtractionProgressEvent } from '../../lib/api';
import { colors, fonts, radii } from '../../theme/tokens';

const TIPS = [
  '🔒 Tu foto original nunca se guarda; solo conservamos tus prendas recortadas.',
  '✨ Puedes renombrar, editar color o marcar prendas «En lavandería» en su ficha.',
  '👗 Mientras más prendas reales subas, mejores combinaciones según el clima.',
  '🛍 Cada recorte pesa apenas ~12 KB para cargar al instante en tu clóset.',
];

interface PhotoScanOverlayProps {
  progressEvent: ExtractionProgressEvent | null;
}

export function PhotoScanOverlay({ progressEvent }: PhotoScanOverlayProps) {
  const scanAnim = useRef(new Animated.Value(0)).current;
  const [height, setHeight] = useState(280);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 1850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 1850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scanAnim]);

  const translateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [8, Math.max(24, height - 18)],
  });

  const phaseLabel = useMemo(() => {
    if (!progressEvent) return '✨ Escaneando prendas…';
    if (progressEvent.phase === 'queued') {
      return `⏳ En fila · turno #${progressEvent.queuePosition ?? 2}`;
    }
    if (progressEvent.phase === 'retrying') {
      return `🔄 Reintentando en ${progressEvent.countdownSeconds ?? 3}s…`;
    }
    if (progressEvent.phase === 'uploading') {
      return '📤 Subiendo al estudio IA…';
    }
    if (progressEvent.phase === 'checking_queue') {
      return '✨ Preparando turno…';
    }
    return '✨ Escaneando prendas…';
  }, [progressEvent]);

  return (
    <View
      style={styles.scanOverlay}
      onLayout={(e) => {
        const h = e.nativeEvent.layout.height;
        if (h > 40) setHeight(h);
      }}
    >
      <Animated.View style={[styles.scanBeamWrap, { transform: [{ translateY }] }]}>
        <View style={styles.scanTrail} />
        <View style={styles.scanLine} />
      </Animated.View>

      <View style={styles.scanPill}>
        <View style={styles.scanDot} />
        <Text style={styles.scanPillText} numberOfLines={1}>
          {phaseLabel}
        </Text>
      </View>
    </View>
  );
}

interface GarmentExtractionLoaderProps {
  mode: 'outfit' | 'single';
  progressEvent: ExtractionProgressEvent | null;
  onCancel: () => void;
}

export function GarmentExtractionLoader({
  mode,
  progressEvent,
  onCancel,
}: GarmentExtractionLoaderProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [percent, setPercent] = useState(8);
  const progressAnim = useRef(new Animated.Value(8)).current;
  const pulseAnim = useRef(new Animated.Value(0.45)).current;

  const isWaitingQueue =
    progressEvent?.phase === 'queued' || progressEvent?.phase === 'retrying';

  // Tick elapsed clock and smooth asymptotic progress (pauses while waiting in queue/retry)
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - start);
      setPercent((prev) => {
        if (isWaitingQueue) return prev;
        if (prev >= 94) return 94;
        const step = prev < 45 ? 5.2 : prev < 72 ? 3.1 : prev < 86 ? 1.5 : 0.7;
        return Math.min(94, Math.round((prev + step) * 10) / 10);
      });
    }, 500);
    return () => clearInterval(timer);
  }, [isWaitingQueue]);

  // Animate progress bar smoothly
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: percent,
      duration: 460,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [percent, progressAnim]);

  // Subtle skeleton pulse & live queue dot breathing
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  // Rotate calm fashion/privacy micro-tips every 3.8s
  useEffect(() => {
    const tipTimer = setInterval(() => {
      setTipIndex((i) => (i + 1) % TIPS.length);
    }, 3800);
    return () => clearInterval(tipTimer);
  }, []);

  const elapsedSec = Math.floor(elapsedMs / 1000);
  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, '0');
  const elapsedLabel = `${mins}:${secs}`;

  const currentStage =
    percent < 24 ? 0 : percent < 54 ? 1 : percent < 82 ? 2 : 3;

  const stages = useMemo(
    () => [
      {
        title: 'Preparando tu foto',
        sub: 'Ajustando encuadre y luz de estudio',
      },
      {
        title: 'Detectando cada prenda',
        sub:
          mode === 'outfit'
            ? 'Buscando top, pantalón, abrigo, calzado y bolso'
            : 'Ubicando tu prenda principal',
      },
      {
        title: 'Recortando en estudio IA',
        sub: 'Quitando fondo y aislando cada pieza sin cuerpo',
      },
      {
        title: 'Puliendo detalles finales',
        sub: 'Dejando tus recortes listos para colgar en el clóset',
      },
    ],
    [mode]
  );

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const skeletonLabels =
    mode === 'outfit' ? ['Top', 'Inferior', 'Calzado'] : ['Prenda'];

  return (
    <View style={styles.card}>
      {/* Live Queue / High-Demand Banner */}
      {isWaitingQueue && (
        <View style={styles.queueCard}>
          <View style={styles.queueHead}>
            <View style={styles.queueLeft}>
              <Animated.View style={[styles.queueDot, { opacity: pulseAnim }]} />
              <Text style={styles.queueTitle}>
                {progressEvent?.phase === 'retrying'
                  ? 'Alta demanda · en fila de espera'
                  : 'Sala de espera del estudio IA'}
              </Text>
            </View>
            <View style={styles.turnBadge}>
              <Text style={styles.turnText}>{`Turno #${progressEvent?.queuePosition ?? 2}`}</Text>
            </View>
          </View>
          <Text style={styles.queueSub}>
            {progressEvent?.phase === 'retrying'
              ? `Reintentando automáticamente en ${progressEvent.countdownSeconds ?? 3}s… (${progressEvent.retryAttempt ?? 1}/${progressEvent.maxRetries ?? 3})`
              : `Espera estimada: ~${progressEvent?.estimatedWaitSeconds ?? 8}s.`}
          </Text>
          <Text style={styles.queueSafe}>
            Tu foto está segura — no hace falta volver a subirla.
          </Text>
        </View>
      )}

      {/* Header + Progress Bar */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.overline}>ESTUDIO IA EN VIVO</Text>
          <Text style={styles.title}>{stages[currentStage].title}</Text>
        </View>
        <View style={styles.metricsCol}>
          <Text style={styles.percentText}>{`${Math.round(percent)}%`}</Text>
          <Text style={styles.clockText}>{elapsedLabel}</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: barWidth }]} />
      </View>

      {/* 4-Step Fashion Atelier Checklist */}
      <View style={styles.stagesList}>
        {stages.map((st, idx) => {
          const isDone = idx < currentStage;
          const isActive = idx === currentStage;
          return (
            <View key={st.title} style={styles.stageRow}>
              <View
                style={[
                  styles.stageDot,
                  isDone && styles.stageDotDone,
                  isActive && styles.stageDotActive,
                ]}
              >
                {isDone ? (
                  <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                ) : isActive ? (
                  <Animated.View style={[styles.stageInnerDot, { opacity: pulseAnim }]} />
                ) : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.stageTitle,
                    isDone && styles.stageTitleDone,
                    isActive && styles.stageTitleActive,
                  ]}
                >
                  {st.title}
                </Text>
                {isActive && <Text style={styles.stageSub}>{st.sub}</Text>}
              </View>
            </View>
          );
        })}
      </View>

      {/* Pulsing Garment Skeleton Preview */}
      <View style={styles.skeletonRow}>
        {skeletonLabels.map((lbl) => (
          <Animated.View
            key={lbl}
            style={[styles.skeletonSlot, { opacity: pulseAnim }]}
          >
            <View style={styles.skeletonShape} />
            <Text style={styles.skeletonLabel}>{lbl}</Text>
          </Animated.View>
        ))}
      </View>

      {/* Rotating Fashion / Privacy Micro-tip */}
      <View style={styles.tipBox}>
        <Text style={styles.tipText}>{TIPS[tipIndex]}</Text>
      </View>

      {/* Cancel button */}
      <Pressable style={styles.cancelBtn} onPress={onCancel}>
        <Text style={styles.cancelText}>Cancelar espera</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.24)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 14,
  },
  scanBeamWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 30,
    justifyContent: 'flex-end',
  },
  scanTrail: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 2,
    backgroundColor: 'rgba(201, 138, 126, 0.22)',
  },
  scanLine: {
    height: 3,
    backgroundColor: colors.accentPrimary,
    shadowColor: '#C98A7E',
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  scanPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(250, 248, 245, 0.94)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    maxWidth: '90%',
  },
  scanDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accentPrimary,
  },
  scanPillText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },

  card: {
    marginTop: 14,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    padding: 16,
    gap: 12,
  },
  queueCard: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
    borderRadius: 16,
    padding: 12,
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
    width: 9,
    height: 9,
    borderRadius: 5,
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
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },
  queueSafe: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.textSecondary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: colors.accentPrimaryHover,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 1,
  },
  metricsCol: {
    alignItems: 'flex-end',
  },
  percentText: {
    fontFamily: fonts.uiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  clockText: {
    fontFamily: fonts.uiMedium,
    fontSize: 11,
    color: colors.textSecondary,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.accentPrimary,
  },
  stagesList: {
    gap: 8,
    paddingTop: 2,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stageDot: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stageDotDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  stageDotActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  stageInnerDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accentPrimaryHover,
  },
  stageTitle: {
    fontFamily: fonts.uiMedium,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  stageTitleDone: {
    color: colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  stageTitleActive: {
    fontFamily: fonts.uiBold,
    color: colors.textPrimary,
  },
  stageSub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
    marginTop: 1,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 2,
  },
  skeletonSlot: {
    flex: 1,
    height: 68,
    borderRadius: 14,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  skeletonShape: {
    width: 28,
    height: 24,
    borderRadius: 8,
    backgroundColor: colors.borderSubtle,
  },
  skeletonLabel: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10,
    color: colors.textSecondary,
  },
  tipBox: {
    backgroundColor: colors.bgCanvas,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  tipText: {
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  cancelBtn: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
  },
  cancelText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
});
