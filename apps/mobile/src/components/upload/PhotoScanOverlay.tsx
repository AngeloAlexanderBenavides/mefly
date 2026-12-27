import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { ExtractionProgressEvent } from '../../lib/api';
import { USE_NATIVE_DRIVER, webBackdropBlur } from '../../lib/platform';
import { colors, fonts, radii } from '../../theme/tokens';

export interface PhotoScanOverlayProps {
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

  const webBlurStyle = webBackdropBlur(10);

  return (
    <View
      style={styles.scanOverlay}
      pointerEvents="none"
      onLayout={(e) => {
        const h = e.nativeEvent.layout.height;
        if (h > 40) setHeight(h);
      }}
    >
      <View style={styles.focusFrame}>
        <View style={[styles.focusCorner, styles.cornerTL]} />
        <View style={[styles.focusCorner, styles.cornerTR]} />
        <View style={[styles.focusCorner, styles.cornerBL]} />
        <View style={[styles.focusCorner, styles.cornerBR]} />
      </View>

      <Animated.View style={[styles.lightVeil, { transform: [{ translateY }] }]}>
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

const styles = StyleSheet.create({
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
});
