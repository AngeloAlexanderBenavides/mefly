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

const HOME_TOUR_SEEN_KEY = 'me_fly_home_tour_seen_v1';

export async function readHomeTourSeen(): Promise<boolean> {
  try {
    const val =
      Platform.OS === 'web'
        ? typeof window !== 'undefined'
          ? window.localStorage.getItem(HOME_TOUR_SEEN_KEY)
          : null
        : await AsyncStorage.getItem(HOME_TOUR_SEEN_KEY);
    return val === '1';
  } catch {
    return false;
  }
}

export async function markHomeTourSeen(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(HOME_TOUR_SEEN_KEY, '1');
      }
    } else {
      await AsyncStorage.setItem(HOME_TOUR_SEEN_KEY, '1');
    }
  } catch {
    // Non-blocking
  }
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
  showSwipeCue: boolean;
}

const TOUR_STEPS: ReadonlyArray<TourStepMeta> = [
  {
    tag: 'PASO 1 DE 3',
    title: 'Sube tu ropa',
    cta: 'Siguiente →',
    padding: 9,
    circular: true,
    radius: 36,
    showSwipeCue: false,
  },
  {
    tag: 'PASO 2 DE 3',
    title: 'Combina deslizando',
    cta: 'Siguiente →',
    padding: 4,
    circular: false,
    radius: 24,
    showSwipeCue: true,
  },
  {
    tag: 'PASO 3 DE 3',
    title: 'Guarda o comparte',
    cta: 'Listo',
    padding: 6,
    circular: false,
    radius: 28,
    showSwipeCue: false,
  },
];

function StepDescription({ step }: { step: number }) {
  if (step === 0) {
    return (
      <Text style={styles.desc}>
        {'Toca '}
        <Text style={styles.descBold}>+</Text>
        {' abajo para tomar una foto y sacar tus prendas en segundos.'}
      </Text>
    );
  }
  if (step === 1) {
    return (
      <Text style={styles.desc}>
        Desliza a los lados o usa las flechas para probar combinaciones en tu clóset.
      </Text>
    );
  }
  return (
    <Text style={styles.desc}>
      {'Toca '}
      <Text style={styles.descBold}>Usar hoy</Text>
      {' para guardarlo en Looks o '}
      <Text style={styles.descBold}>Share</Text>
      {' para crear tu tarjeta.'}
    </Text>
  );
}

export function HomeSpotlightTour({
  visible,
  step,
  frameRect,
  targetRect,
  onNext,
  onSkip,
  onPressPlusTarget,
}: HomeSpotlightTourProps) {
  const { width: winW } = useWindowDimensions();
  const haloAnim = useRef(new Animated.Value(0)).current;
  const swipeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    const haloLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(haloAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    haloLoop.start();
    return () => haloLoop.stop();
  }, [visible, haloAnim]);

  useEffect(() => {
    if (!visible || step !== 1) {
      swipeAnim.setValue(0);
      return;
    }
    const swipeLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(swipeAnim, {
          toValue: 14,
          duration: 550,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(swipeAnim, {
          toValue: -14,
          duration: 600,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(swipeAnim, {
          toValue: 0,
          duration: 550,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );
    swipeLoop.start();
    return () => swipeLoop.stop();
  }, [visible, step, swipeAnim]);

  if (!visible || frameRect.width <= 0 || frameRect.height <= 0) return null;

  const safeStep = Math.max(0, Math.min(TOUR_STEPS.length - 1, step));
  const meta = TOUR_STEPS[safeStep];
  const isDesktopFrame = Platform.OS === 'web' && winW >= 520;

  // Frame-local spotlight cutout coordinates
  let lx = frameRect.width / 2 - 32;
  let ly = frameRect.height - 90;
  let lw = 64;
  let lh = 64;
  let r = meta.radius;

  if (targetRect && targetRect.width > 0 && targetRect.height > 0) {
    const pad = meta.padding;
    const rawX = targetRect.x - frameRect.x - pad;
    const rawY = targetRect.y - frameRect.y - pad;
    const rawW = targetRect.width + pad * 2;
    const rawH = targetRect.height + pad * 2;

    lx = Math.max(2, Math.min(frameRect.width - 20, rawX));
    ly = Math.max(2, Math.min(frameRect.height - 20, rawY));
    lw = Math.max(16, Math.min(frameRect.width - lx - 2, rawW));
    lh = Math.max(16, Math.min(frameRect.height - ly - 2, rawH));

    if (meta.circular) {
      const side = Math.max(lw, lh);
      const cx = lx + lw / 2;
      const cy = ly + lh / 2;
      lw = Math.min(side, frameRect.width - 4);
      lh = lw;
      lx = Math.max(2, Math.min(frameRect.width - lw - 2, cx - lw / 2));
      ly = Math.max(2, Math.min(frameRect.height - lh - 2, cy - lh / 2));
      r = lw / 2;
    } else {
      r = Math.min(meta.radius, lw / 2, lh / 2);
    }
  }

  const targetCenterX = lx + lw / 2;
  const caretLeft = Math.max(24, Math.min(frameRect.width - 60, targetCenterX - 18 - 6));

  // Non-overlapping tooltip placement
  const spaceBelow = frameRect.height - (ly + lh);
  let cardVerticalStyle: { top?: number; bottom?: number };
  let caretDirection: 'up' | 'down';

  if (safeStep === 0 || safeStep === 2) {
    cardVerticalStyle = { bottom: Math.max(18, frameRect.height - ly + 16) };
    caretDirection = 'down';
  } else if (spaceBelow >= 178) {
    cardVerticalStyle = { top: ly + lh + 14 };
    caretDirection = 'up';
  } else {
    cardVerticalStyle = { top: 18 };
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
          {/* SVG backdrop with true transparent spotlight cutout */}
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

          {/* Subtle pulsing halo around spotlight */}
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

          {/* Interactive cutout on Step 1 lets user jump straight into camera */}
          {safeStep === 0 && (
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
          )}

          {/* Animated swipe cue on Step 2 */}
          {meta.showSwipeCue && (
            <View
              pointerEvents="none"
              style={[
                styles.swipeCueWrap,
                { top: ly + Math.min(130, lh * 0.34) },
              ]}
            >
              <Animated.View
                style={[
                  styles.swipeCue,
                  { transform: [{ translateX: swipeAnim }] },
                ]}
              >
                <Ionicons name="chevron-back" size={14} color={colors.textPrimary} />
                <Text style={styles.swipeCueText}>Desliza</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.textPrimary} />
              </Animated.View>
            </View>
          )}

          {/* Non-overlapping editorial tooltip card */}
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
        </View>
      </View>
    </Modal>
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
  halo: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 248, 245, 0.72)',
  },
  cutoutTap: {
    position: 'absolute',
    zIndex: 4,
  },
  swipeCueWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  swipeCue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(250, 248, 245, 0.95)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    shadowColor: '#18181A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  swipeCueText: {
    fontFamily: fonts.uiBold,
    fontSize: 11.5,
    color: colors.textPrimary,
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
    paddingVertical: 16,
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
    marginBottom: 6,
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
    marginBottom: 14,
  },
  descBold: {
    fontFamily: fonts.uiBold,
    color: colors.textPrimary,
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
