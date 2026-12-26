import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { resolveGarmentLayer } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';
import { Garment, SwipeLane } from '../../types/models';

interface Props {
  legs?: Garment;
  prevLegs?: Garment;
  nextLegs?: Garment;
  hidden: boolean;
  activeZone: SwipeLane;
  isLocked: boolean;
  interactive: boolean;
  compact?: boolean;
  choreographyKey?: number;
  onSelectZone: (lane: SwipeLane) => void;
  onStepLane: (lane: SwipeLane, dir: -1 | 1) => void;
  onToggleLock: (lane: SwipeLane) => void;
}

const garmentSrc = (g: Garment) =>
  g.imageUrl ? { uri: g.imageUrl } : resolveGarmentLayer(g.svgKey);

export function ClosetBottomRack({
  legs,
  prevLegs,
  nextLegs,
  hidden,
  activeZone,
  isLocked,
  interactive,
  compact = false,
  choreographyKey = 0,
  onSelectZone,
  onStepLane,
  onToggleLock,
}: Props) {
  const isFocused = activeZone === 'legs';
  const collapseAnim = useRef(new Animated.Value(hidden ? 0 : 1)).current;
  const popX = useRef(new Animated.Value(0)).current;
  const popScale = useRef(new Animated.Value(1)).current;
  const popOpacity = useRef(new Animated.Value(1)).current;
  const lastTapRef = useRef<number>(0);
  const mountedRef = useRef(false);

  useEffect(() => {
    Animated.timing(collapseAnim, {
      toValue: hidden ? 0 : 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [hidden, collapseAnim]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    popX.stopAnimation();
    popScale.stopAnimation();
    popOpacity.stopAnimation();

    popX.setValue(14);
    popScale.setValue(0.96);
    popOpacity.setValue(0.5);

    Animated.parallel([
      Animated.timing(popX, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(popScale, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(popOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: false,
      }),
    ]).start();
  }, [legs?.id, choreographyKey, popX, popScale, popOpacity]);

  const maxHeight = collapseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, compact ? 114 : 154],
  });

  const handlePress = () => {
    if (!interactive) return;
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      lastTapRef.current = 0;
      onToggleLock('legs');
      return;
    }
    lastTapRef.current = now;
    onSelectZone('legs');
  };

  return (
    <Animated.View
      pointerEvents={hidden ? 'none' : 'auto'}
      style={[
        styles.zone,
        {
          maxHeight,
          opacity: collapseAnim,
          marginTop: hidden ? 0 : 4,
        },
      ]}
    >
      <Pressable onPress={() => interactive && onSelectZone('legs')}>
        {/* Lower wooden rail */}
        <View style={styles.rackBarWrap} pointerEvents="none">
          <View style={styles.rackCap} />
          <View style={styles.rackBar}>
            <View style={styles.rackHighlight} />
          </View>
          <View style={styles.rackCap} />
        </View>

        {/* Holding clips */}
        <View style={styles.clipsRow} pointerEvents="none">
          <View style={[styles.clip, isFocused && styles.clipFocused]} />
          <View style={[styles.clip, isFocused && styles.clipFocused]} />
        </View>

        <View style={[styles.content, compact && styles.contentCompact]}>
          {interactive && prevLegs && (
            <Pressable
              style={[styles.ghost, styles.ghostLeft, isFocused && styles.ghostFocused]}
              onPress={() => {
                onSelectZone('legs');
                onStepLane('legs', -1);
              }}
              accessibilityLabel={`Cambiar a ${prevLegs.name}`}
            >
              <Image source={garmentSrc(prevLegs)} style={styles.ghostImg} resizeMode="contain" />
            </Pressable>
          )}

          {legs && (
            <Animated.View
              style={[
                styles.garmentWrap,
                {
                  opacity: popOpacity,
                  transform: [{ translateX: popX }, { scale: popScale }],
                },
              ]}
            >
              <Pressable onPress={handlePress} accessibilityLabel={`Inferior: ${legs.name}`}>
                <Image
                  source={garmentSrc(legs)}
                  style={compact ? styles.imgCompact : styles.img}
                  resizeMode="contain"
                />
              </Pressable>
              {isLocked && (
                <Pressable
                  style={styles.lockPill}
                  onPress={() => onToggleLock('legs')}
                  hitSlop={8}
                >
                  <Text style={styles.lockText}>🔒</Text>
                </Pressable>
              )}
            </Animated.View>
          )}

          {interactive && nextLegs && (
            <Pressable
              style={[styles.ghost, styles.ghostRight, isFocused && styles.ghostFocused]}
              onPress={() => {
                onSelectZone('legs');
                onStepLane('legs', 1);
              }}
              accessibilityLabel={`Cambiar a ${nextLegs.name}`}
            >
              <Image source={garmentSrc(nextLegs)} style={styles.ghostImg} resizeMode="contain" />
            </Pressable>
          )}

          {interactive && isFocused && legs && (
            <Pressable
              style={styles.itemTag}
              onPress={() => onToggleLock('legs')}
              accessibilityLabel={`Fijar o desbloquear ${legs.name}`}
            >
              <Text style={styles.tagName} numberOfLines={1}>
                {isLocked ? '🔒 ' : ''}{legs.name}
              </Text>
              <Text style={styles.tagUses}>
                {legs.wearCount} uso{legs.wearCount === 1 ? '' : 's'}
              </Text>
            </Pressable>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  zone: {
    position: 'relative',
    overflow: 'hidden',
  },
  rackBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 18,
    zIndex: 4,
  },
  rackCap: {
    width: 6,
    height: 10,
    borderRadius: 3,
    backgroundColor: '#9B8974',
  },
  rackBar: {
    flex: 1,
    height: 5,
    borderRadius: 9999,
    backgroundColor: '#C9B499',
    overflow: 'hidden',
  },
  rackHighlight: {
    position: 'absolute',
    top: 1,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: '#F3EAE0',
    opacity: 0.78,
  },
  clipsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 36,
    marginTop: -3,
    zIndex: 7,
  },
  clip: {
    width: 8,
    height: 11,
    borderRadius: 2,
    backgroundColor: '#9B8974',
  },
  clipFocused: {
    backgroundColor: colors.accentPrimary,
  },
  content: {
    height: 132,
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: -3,
    position: 'relative',
  },
  contentCompact: {
    height: 98,
  },
  garmentWrap: {
    position: 'relative',
    zIndex: 5,
  },
  img: {
    width: 118,
    height: 126,
  },
  imgCompact: {
    width: 84,
    height: 92,
  },
  ghost: {
    position: 'absolute',
    top: 10,
    width: 78,
    height: 98,
    opacity: 0.16,
    transform: [{ scale: 0.68 }],
    zIndex: 3,
  },
  ghostFocused: {
    opacity: 0.34,
  },
  ghostLeft: { left: 2 },
  ghostRight: { right: 2 },
  ghostImg: { width: '100%', height: '100%' },
  lockPill: {
    position: 'absolute',
    top: 6,
    right: -10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },
  lockText: { fontSize: 10 },
  itemTag: {
    position: 'absolute',
    bottom: 4,
    alignSelf: 'center',
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    shadowColor: '#18181A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  tagName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textPrimary,
    maxWidth: 150,
  },
  tagUses: {
    fontFamily: fonts.uiMedium,
    fontSize: 10.5,
    color: colors.accentPrimary,
  },
});
