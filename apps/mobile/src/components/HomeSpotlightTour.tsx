import React, { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Mask, Rect } from 'react-native-svg';
import { colors, fonts, radii } from '../theme/tokens';

const HOME_TOUR_LEGACY_KEY = 'me_fly_home_tour_seen_v1';
const HOME_TOUR_STATE_KEY = 'me_fly_home_tour_state_v2';

export type HomeTourState =
  | { status: 'unstarted' }
  | { status: 'active'; step: number }
  | { status: 'replay'; step: number }
  | { status: 'awaiting_upload'; photoCountBefore: number }
  | { status: 'awaiting_share' }
  | { status: 'done' };

async function storageGet(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    }
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

async function storageSet(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    } else {
      await AsyncStorage.setItem(key, value);
    }
  } catch {
    // Non-blocking
  }
}

export async function readHomeTourState(): Promise<HomeTourState> {
  const raw = await storageGet(HOME_TOUR_STATE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as HomeTourState;
      if (parsed && typeof parsed.status === 'string') {
        if ((parsed.status === 'active' || parsed.status === 'replay') && typeof parsed.step === 'number') {
          return { status: parsed.status, step: Math.max(0, Math.min(2, parsed.step)) };
        }
        if (parsed.status === 'awaiting_upload' && typeof parsed.photoCountBefore === 'number') {
          return { status: 'awaiting_upload', photoCountBefore: parsed.photoCountBefore };
        }
        if (parsed.status === 'awaiting_share' || parsed.status === 'done' || parsed.status === 'unstarted') {
          return parsed;
        }
      }
    } catch {
      // Fallback below
    }
  }
  const legacy = await storageGet(HOME_TOUR_LEGACY_KEY);
  if (legacy === '1') return { status: 'done' };
  return { status: 'unstarted' };
}

export async function writeHomeTourState(state: HomeTourState): Promise<void> {
  await storageSet(HOME_TOUR_STATE_KEY, JSON.stringify(state));
}

export async function markHomeTourDone(): Promise<void> {
  await Promise.all([
    storageSet(HOME_TOUR_STATE_KEY, JSON.stringify({ status: 'done' })),
    storageSet(HOME_TOUR_LEGACY_KEY, '1'),
  ]);
}

export interface TourRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HomeSpotlightTourProps {
  visible: boolean;
  step: number; // 0, 1, 2
  frameRect: TourRect;
  targetRect: TourRect | null;
  topInset?: number;
  stepFeedback?: string | null;
  onNext: () => void;
  onSkip: () => void;
  onPressPlusTarget: () => void;
}

interface TourStepMeta {
  tag: string;
  title: string;
  cta: string;
  padding: number;
  circular?: boolean;
  radius: number;
}

const TOUR_STEPS: ReadonlyArray<TourStepMeta> = [
  {
    tag: 'PASO 1 DE 3',
    title: 'Sube tu ropa',
    cta: 'Siguiente →',
    padding: 9,
    circular: true,
    radius: 36,
  },
  {
    tag: 'PASO 2 DE 3',
    title: 'Combina deslizando',
    cta: 'Siguiente →',
    padding: 4,
    circular: false,
    radius: 24,
  },
  {
    tag: 'PASO 3 DE 3',
    title: 'Guarda o comparte',
    cta: 'Listo',
    padding: 6,
    circular: false,
    radius: 28,
  },
];

function StepDescription({ step }: { step: number }) {
  if (step === 0) {
    return (
      <Text style={styles.desc}>
        {'Toca '}
        <Text style={styles.descBold}>+</Text>
        {' abajo para tomar una foto. Al volver seguiremos con el paso 2.'}
      </Text>
    );
  }
  if (step === 1) {
    return (
      <Text style={styles.desc}>
        Desliza sobre tu ropa o toca las flechas para probar combinaciones.
      </Text>
    );
  }
  return (
    <Text style={styles.desc}>
      {'Prueba '}
      <Text style={styles.descBold}>Otra idea</Text>
      {', guarda con '}
      <Text style={styles.descBold}>Usar hoy</Text>
      {' o crea tu tarjeta con '}
      <Text style={styles.descBold}>Share</Text>
      {'.'}
    </Text>
  );
}

export function HomeSpotlightTour({
  visible,
  step,
  frameRect,
  targetRect,
  topInset = 0,
  stepFeedback = null,
  onNext,
  onSkip,
  onPressPlusTarget,
}: HomeSpotlightTourProps) {
  const { width: winW } = useWindowDimensions();
  const haloAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    if (
      Platform.OS === 'web' &&
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
    const haloLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(haloAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    haloLoop.start();
    return () => haloLoop.stop();
  }, [visible, haloAnim]);

  if (!visible || frameRect.width <= 0 || frameRect.height <= 0) return null;

  const safeStep = Math.max(0, Math.min(TOUR_STEPS.length - 1, step));
  const meta = TOUR_STEPS[safeStep];
  const isDesktopFrame = Platform.OS === 'web' && winW >= 520;

  // Frame-local spotlight cutout coordinates (clamped strictly inside frame)
  let lx = Math.max(2, frameRect.width / 2 - 32);
  let ly = Math.max(2, frameRect.height - 90);
  let lw = 64;
  let lh = 64;
  let r = meta.radius;

  if (targetRect && targetRect.width > 0 && targetRect.height > 0) {
    const pad = meta.padding;
    const rawX = targetRect.x - frameRect.x - pad;
    const rawY = targetRect.y - frameRect.y - pad;
    const rawW = targetRect.width + pad * 2;
    const rawH = targetRect.height + pad * 2;

    lx = Math.max(0, Math.min(frameRect.width - 16, rawX));
    ly = Math.max(0, Math.min(frameRect.height - 16, rawY));
    lw = Math.max(16, Math.min(frameRect.width - lx, rawW));
    lh = Math.max(16, Math.min(frameRect.height - ly, rawH));

    if (meta.circular) {
      const side = Math.max(lw, lh);
      const cx = lx + lw / 2;
      const cy = ly + lh / 2;
      lw = Math.min(side, frameRect.width - 4);
      lh = lw;
      lx = Math.max(0, Math.min(frameRect.width - lw, cx - lw / 2));
      ly = Math.max(0, Math.min(frameRect.height - lh, cy - lh / 2));
      r = lw / 2;
    } else {
      r = Math.min(meta.radius, lw / 2, lh / 2);
    }
  }

  const targetCenterX = lx + lw / 2;
  const caretLeft = Math.max(24, Math.min(frameRect.width - 60, targetCenterX - 18 - 6));

  // Smart non-overlapping tooltip placement (respects FloatingCapsuleNav height ~86px)
  const navReserve = 86;
  const spaceBelow = frameRect.height - navReserve - (ly + lh);
  let cardVerticalStyle: { top?: number; bottom?: number };
  let caretDirection: 'up' | 'down';

  if (safeStep === 0) {
    cardVerticalStyle = { bottom: Math.max(18, frameRect.height - ly + 16) };
    caretDirection = 'down';
  } else if (safeStep === 2) {
    cardVerticalStyle = { bottom: Math.max(96, frameRect.height - ly + 14) };
    caretDirection = 'down';
  } else if (spaceBelow >= 172) {
    cardVerticalStyle = { top: ly + lh + 12 };
    caretDirection = 'up';
  } else {
    cardVerticalStyle = { top: Math.max(12, topInset + 6) };
    caretDirection = 'down';
  }

  const haloScale = haloAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.035],
  });

  const haloOpacity = haloAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 0.22],
  });

  const tooltipNode = (
    <View style={[styles.tourCard, cardVerticalStyle]}>
      {caretDirection === 'up' && (
        <View style={[styles.caret, styles.caretUp, { left: caretLeft }]} />
      )}

      <View style={styles.cardHead}>
        <Text style={styles.tag}>{meta.tag}</Text>
        <Pressable onPress={onSkip} hitSlop={8} accessibilityRole="button">
          <Text style={styles.skip}>Omitir</Text>
        </Pressable>
      </View>

      <Text style={styles.title}>{meta.title}</Text>
      <StepDescription step={safeStep} />

      {stepFeedback ? (
        <View style={styles.feedbackPill}>
          <Ionicons name="checkmark-circle" size={14} color={colors.accentPrimaryHover} />
          <Text style={styles.feedbackText} numberOfLines={2}>
            {stepFeedback}
          </Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.dots}>
          {TOUR_STEPS.map((item, idx) => (
            <View
              key={item.tag}
              style={[styles.dot, idx === safeStep && styles.dotActive]}
            />
          ))}
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.nextBtn,
            pressed && { opacity: 0.88 },
          ]}
          onPress={onNext}
          accessibilityRole="button"
        >
          <Text style={styles.nextBtnText}>{meta.cta}</Text>
        </Pressable>
      </View>

      {caretDirection === 'down' && (
        <View style={[styles.caret, styles.caretDown, { left: caretLeft }]} />
      )}
    </View>
  );

  // Step 0 highlights the '+' FAB inside FloatingCapsuleNav, so it renders inside a Modal
  // with a true SVG mask cutout and a live tap target directly over '+'.
  if (safeStep === 0) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onSkip}
      >
        <View style={styles.modalRoot} pointerEvents="box-none">
          <View
            style={[
              styles.frameClip,
              {
                left: frameRect.x,
                top: frameRect.y,
                width: frameRect.width,
                height: frameRect.height,
                borderRadius: isDesktopFrame ? 34 : 0,
              },
            ]}
          >
            <Svg
              width={frameRect.width}
              height={frameRect.height}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            >
              <Defs>
                <Mask id="meFlyTourMask">
                  <Rect x={0} y={0} width={frameRect.width} height={frameRect.height} fill="#FFFFFF" />
                  <Rect x={lx} y={ly} width={lw} height={lh} rx={r} ry={r} fill="#000000" />
                </Mask>
              </Defs>
              <Rect
                x={0}
                y={0}
                width={frameRect.width}
                height={frameRect.height}
                fill="rgba(24, 24, 26, 0.48)"
                mask="url(#meFlyTourMask)"
              />
              <Rect
                x={lx}
                y={ly}
                width={lw}
                height={lh}
                rx={r}
                ry={r}
                fill="none"
                stroke={colors.accentPrimary}
                strokeWidth={2.5}
              />
            </Svg>

            <Animated.View
              pointerEvents="none"
              style={[
                styles.halo,
                {
                  left: lx - 5,
                  top: ly - 5,
                  width: lw + 10,
                  height: lh + 10,
                  borderRadius: r + 5,
                  opacity: haloOpacity,
                  transform: [{ scale: haloScale }],
                },
              ]}
            />

            <Pressable
              style={[
                styles.cutoutTap,
                {
                  left: lx,
                  top: ly,
                  width: lw,
                  height: lh,
                  borderRadius: r,
                },
              ]}
              onPress={onPressPlusTarget}
              accessibilityRole="button"
              accessibilityLabel="Abrir cámara para subir tu ropa"
            />

            {tooltipNode}
          </View>
        </View>
      </Modal>
    );
  }

  // Steps 1 & 2 render in-tree (NO Modal) with 4 surrounding dark panels so the
  // spotlight hole is 100% unobstructed and touch-through for swipes & button taps.
  const bottomPanelTop = Math.min(frameRect.height, ly + lh);
  const rightPanelLeft = Math.min(frameRect.width, lx + lw);

  return (
    <View style={styles.inlineOverlay} pointerEvents="box-none">
      {/* 4 dark surround panels leaving the cutout completely open */}
      <View
        style={[
          styles.dimPanel,
          { top: 0, left: 0, right: 0, height: Math.max(0, ly) },
        ]}
      />
      <View
        style={[
          styles.dimPanel,
          { top: bottomPanelTop, left: 0, right: 0, bottom: 0 },
        ]}
      />
      <View
        style={[
          styles.dimPanel,
          { top: ly, left: 0, width: Math.max(0, lx), height: lh },
        ]}
      />
      <View
        style={[
          styles.dimPanel,
          { top: ly, left: rightPanelLeft, right: 0, height: lh },
        ]}
      />

      {/* Non-blocking spotlight ring + pulsing halo */}
      <View
        pointerEvents="none"
        style={[
          styles.cutoutRing,
          {
            left: lx,
            top: ly,
            width: lw,
            height: lh,
            borderRadius: r,
          },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            left: lx - 5,
            top: ly - 5,
            width: lw + 10,
            height: lh + 10,
            borderRadius: r + 5,
            opacity: haloOpacity,
            transform: [{ scale: haloScale }],
          },
        ]}
      />

      {tooltipNode}
    </View>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  frameClip: {
    position: 'absolute',
    overflow: 'hidden',
  },
  inlineOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 80,
  },
  dimPanel: {
    position: 'absolute',
    backgroundColor: 'rgba(24, 24, 26, 0.46)',
  },
  cutoutRing: {
    position: 'absolute',
    borderWidth: 2.5,
    borderColor: colors.accentPrimary,
  },
  halo: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 248, 245, 0.72)',
  },
  cutoutTap: {
    position: 'absolute',
    zIndex: 4,
  },
  tourCard: {
    position: 'absolute',
    left: 18,
    right: 18,
    zIndex: 10,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 15,
    shadowColor: '#18181A',
    shadowOpacity: 0.22,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 12 },
    elevation: 16,
  },
  caret: {
    position: 'absolute',
    width: 12,
    height: 12,
    backgroundColor: colors.bgCanvas,
    borderColor: colors.borderSubtle,
    transform: [{ rotate: '45deg' }],
  },
  caretUp: {
    top: -6.5,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  caretDown: {
    bottom: -6.5,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  tag: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.4,
    color: colors.accentPrimaryHover,
  },
  skip: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  desc: {
    fontFamily: fonts.ui,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  descBold: {
    fontFamily: fonts.uiBold,
    color: colors.textPrimary,
  },
  feedbackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(201, 138, 126, 0.5)',
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  feedbackText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.borderSubtle,
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.accentPrimary,
  },
  nextBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  nextBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.surfacePure,
  },
});
