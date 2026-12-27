import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Defs, Mask, Rect } from 'react-native-svg';
import { blurActiveWeb, IS_WEB, USE_NATIVE_DRIVER } from '../lib/platform';
import type { TourRect } from '../services/tourStorage';
import { colors } from '../theme/tokens';
import { TOUR_STEPS, TourStepCard } from './TourStepCard';

export {
  markHomeTourDone,
  readHomeTourState,
  writeHomeTourState,
  type HomeTourState,
  type TourRect,
} from '../services/tourStorage';

export interface HomeSpotlightTourProps {
  visible: boolean;
  step: number;
  frameRect: TourRect;
  targetRect: TourRect | null;
  topInset?: number;
  stepFeedback?: string | null;
  onNext: () => void;
  onSkip: () => void;
  onPressPlusTarget: () => void;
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
    blurActiveWeb();
    const haloLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(haloAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    haloLoop.start();
    return () => haloLoop.stop();
  }, [visible, haloAnim]);

  if (!visible || frameRect.width <= 0 || frameRect.height <= 0) return null;

  const safeStep = Math.max(0, Math.min(TOUR_STEPS.length - 1, step));
  const meta = TOUR_STEPS[safeStep];
  const isDesktopFrame = IS_WEB && winW >= 520;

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
    <TourStepCard
      step={safeStep}
      cardVerticalStyle={cardVerticalStyle}
      caretDirection={caretDirection}
      caretLeft={caretLeft}
      stepFeedback={stepFeedback}
      onNext={onNext}
      onSkip={onSkip}
    />
  );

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
              style={[styles.cutoutTap, { left: lx, top: ly, width: lw, height: lh, borderRadius: r }]}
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

  const bottomPanelTop = Math.min(frameRect.height, ly + lh);
  const rightPanelLeft = Math.min(frameRect.width, lx + lw);

  return (
    <View style={styles.inlineOverlay} pointerEvents="box-none">
      <View style={[styles.dimPanel, { top: 0, left: 0, right: 0, height: Math.max(0, ly) }]} />
      <View style={[styles.dimPanel, { top: bottomPanelTop, left: 0, right: 0, bottom: 0 }]} />
      <View style={[styles.dimPanel, { top: ly, left: 0, width: Math.max(0, lx), height: lh }]} />
      <View style={[styles.dimPanel, { top: ly, left: rightPanelLeft, right: 0, height: lh }]} />

      <View
        pointerEvents="none"
        style={[styles.cutoutRing, { left: lx, top: ly, width: lw, height: lh, borderRadius: r }]}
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
  modalRoot: { flex: 1 },
  frameClip: { position: 'absolute', overflow: 'hidden' },
  inlineOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 80 },
  dimPanel: { position: 'absolute', backgroundColor: 'rgba(24, 24, 26, 0.46)' },
  cutoutRing: { position: 'absolute', borderWidth: 2.5, borderColor: colors.accentPrimary },
  halo: { position: 'absolute', borderWidth: 1.5, borderColor: 'rgba(250, 248, 245, 0.72)' },
  cutoutTap: { position: 'absolute', zIndex: 4 },
});
