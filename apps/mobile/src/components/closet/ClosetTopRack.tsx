import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { resolveGarmentLayer } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';
import { Garment, SwipeLane } from '../../types/models';

interface Props {
  torso?: Garment;
  dress?: Garment;
  outer?: Garment;
  prevTop?: Garment;
  nextTop?: Garment;
  activeZone: SwipeLane;
  isTopLocked: boolean;
  isOuterLocked: boolean;
  interactive: boolean;
  compact?: boolean;
  choreographyKey?: number;
  onSelectZone: (lane: SwipeLane) => void;
  onStepLane: (lane: SwipeLane, dir: -1 | 1) => void;
  onToggleLock: (lane: SwipeLane) => void;
}

function BoutiqueHangerSvg({ color }: { color: string }) {
  return (
    <Svg width={90} height={30} viewBox="0 0 120 40" fill="none" style={styles.hangerSvg}>
      <Path
        d="M60 12 C60 6, 67 4, 67 9 C67 13, 60 14, 60 17"
        stroke={color}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <Path
        d="M60 17 L14 34 C11 35, 11 38, 15 38 L105 38 C109 38, 109 35, 106 34 Z"
        stroke={color}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const garmentSrc = (g: Garment) =>
  g.imageUrl ? { uri: g.imageUrl } : resolveGarmentLayer(g.svgKey);

export function ClosetTopRack({
  torso,
  dress,
  outer,
  prevTop,
  nextTop,
  activeZone,
  isTopLocked,
  isOuterLocked,
  interactive,
  compact = false,
  choreographyKey = 0,
  onSelectZone,
  onStepLane,
  onToggleLock,
}: Props) {
  const isDress = Boolean(dress);
  const primary = dress ?? torso;
  const isFocused = activeZone === 'torso' || activeZone === 'outer';
  const showCoatLabel = activeZone === 'outer';
  const labelGarment = showCoatLabel ? outer : primary;
  const labelName = showCoatLabel ? (outer?.name ?? 'Sin abrigo') : (primary?.name ?? 'Sin top');
  const labelUses = showCoatLabel
    ? outer
      ? `${outer.wearCount} uso${outer.wearCount === 1 ? '' : 's'}`
      : 'Capa libre'
    : primary
      ? `${primary.wearCount} uso${primary.wearCount === 1 ? '' : 's'}`
      : '';

  const hangerLocked = showCoatLabel ? isOuterLocked : isTopLocked;
  const lockTarget: SwipeLane = showCoatLabel ? 'outer' : 'torso';

  const swingVal = useRef(new Animated.Value(0)).current;
  const scaleVal = useRef(new Animated.Value(1)).current;
  const opacityVal = useRef(new Animated.Value(1)).current;
  const heightAnim = useRef(new Animated.Value(isDress ? 236 : compact ? 132 : 172)).current;
  const lastTapRef = useRef<number>(0);
  const mountedRef = useRef(false);

  useEffect(() => {
    const targetH = compact ? (isDress ? 176 : 126) : (isDress ? 242 : 172);
    Animated.timing(heightAnim, {
      toValue: targetH,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [isDress, compact, heightAnim]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    swingVal.stopAnimation();
    scaleVal.stopAnimation();
    opacityVal.stopAnimation();

    swingVal.setValue(4);
    scaleVal.setValue(0.96);
    opacityVal.setValue(0.7);

    Animated.parallel([
      Animated.sequence([
        Animated.timing(swingVal, {
          toValue: -2.5,
          duration: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.spring(swingVal, {
          toValue: 0,
          friction: 5,
          tension: 70,
          useNativeDriver: false,
        }),
      ]),
      Animated.timing(scaleVal, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(opacityVal, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [primary?.id, outer?.id, choreographyKey, swingVal, scaleVal, opacityVal]);

  const rotate = swingVal.interpolate({
    inputRange: [-4, 4],
    outputRange: ['-4deg', '4deg'],
  });

  const handleHangerPress = () => {
    if (!interactive) return;
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      lastTapRef.current = 0;
      onToggleLock(lockTarget);
      return;
    }
    lastTapRef.current = now;
    onSelectZone(activeZone === 'outer' ? 'outer' : 'torso');
  };

  return (
    <Pressable style={styles.zone} onPress={() => interactive && onSelectZone('torso')}>
      {/* Wooden/champagne top rack bar */}
      <View style={styles.rackBarWrap} pointerEvents="none">
        <View style={styles.rackCap} />
        <View style={styles.rackBar}>
          <View style={styles.rackHighlight} />
        </View>
        <View style={styles.rackCap} />
      </View>

      <Animated.View style={[styles.railContent, { height: heightAnim }]}>
        {/* Ghost neighbor left (tap to step -1) */}
        {interactive && prevTop && (
          <Pressable
            style={[styles.ghost, styles.ghostLeft, isFocused && styles.ghostFocused]}
            onPress={() => {
              onSelectZone('torso');
              onStepLane('torso', -1);
            }}
            accessibilityLabel={`Cambiar a ${prevTop.name}`}
          >
            <Image source={garmentSrc(prevTop)} style={styles.ghostImg} resizeMode="contain" />
          </Pressable>
        )}

        {/* Hanging main garment (+ optional outer layer side-by-side) */}
        <Animated.View
          style={[
            styles.hangerGroup,
            {
              opacity: opacityVal,
              transform: [{ rotate }, { scale: scaleVal }],
            },
          ]}
        >
          {outer && (
            <Pressable
              style={[styles.hangerUnit, styles.outerUnit]}
              onPress={() => {
                if (!interactive) return;
                const now = Date.now();
                if (now - lastTapRef.current < 300) {
                  lastTapRef.current = 0;
                  onToggleLock('outer');
                  return;
                }
                lastTapRef.current = now;
                onSelectZone('outer');
              }}
              accessibilityLabel={`Abrigo: ${outer.name}`}
            >
              <BoutiqueHangerSvg color={activeZone === 'outer' ? colors.accentPrimary : '#9B8974'} />
              <Image
                source={garmentSrc(outer)}
                style={compact ? styles.outerImgCompact : styles.outerImg}
                resizeMode="contain"
              />
              {isOuterLocked && (
                <Pressable
                  style={styles.lockPill}
                  onPress={() => onToggleLock('outer')}
                  hitSlop={8}
                >
                  <Text style={styles.lockText}>🔒</Text>
                </Pressable>
              )}
            </Pressable>
          )}

          {primary && (
            <Pressable
              style={[styles.hangerUnit, outer && styles.primaryWithOuter]}
              onPress={handleHangerPress}
              accessibilityLabel={`${isDress ? 'Vestido' : 'Top'}: ${primary.name}`}
            >
              <BoutiqueHangerSvg color={activeZone === 'torso' ? colors.accentPrimary : '#9B8974'} />
              <Image
                source={garmentSrc(primary)}
                style={[
                  isDress
                    ? compact
                      ? styles.dressImgCompact
                      : styles.dressImg
                    : compact
                      ? styles.topImgCompact
                      : styles.topImg,
                ]}
                resizeMode="contain"
              />
              {!showCoatLabel && isTopLocked && (
                <Pressable
                  style={styles.lockPill}
                  onPress={() => onToggleLock('torso')}
                  hitSlop={8}
                >
                  <Text style={styles.lockText}>🔒</Text>
                </Pressable>
              )}
            </Pressable>
          )}
        </Animated.View>

        {/* Ghost neighbor right (tap to step +1) */}
        {interactive && nextTop && (
          <Pressable
            style={[styles.ghost, styles.ghostRight, isFocused && styles.ghostFocused]}
            onPress={() => {
              onSelectZone('torso');
              onStepLane('torso', 1);
            }}
            accessibilityLabel={`Cambiar a ${nextTop.name}`}
          >
            <Image source={garmentSrc(nextTop)} style={styles.ghostImg} resizeMode="contain" />
          </Pressable>
        )}

        {/* Clean floating item tag (tap to lock/unlock) */}
        {interactive && (
          <Pressable
            style={styles.itemTag}
            onPress={() => onToggleLock(lockTarget)}
            accessibilityLabel={`Fijar o desbloquear ${labelName}`}
          >
            <Text style={styles.tagName} numberOfLines={1}>
              {hangerLocked ? '🔒 ' : ''}{labelName}
            </Text>
            {labelUses ? (
              <Text style={styles.tagUses}>{labelGarment || showCoatLabel ? labelUses : ''}</Text>
            ) : null}
          </Pressable>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  zone: {
    position: 'relative',
    paddingTop: 6,
  },
  rackBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 4,
    zIndex: 4,
  },
  rackCap: {
    width: 7,
    height: 11,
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
  railContent: {
    position: 'relative',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  hangerGroup: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 6,
    zIndex: 6,
  },
  hangerUnit: {
    alignItems: 'center',
    position: 'relative',
  },
  outerUnit: {
    marginRight: 2,
  },
  primaryWithOuter: {
    marginLeft: 2,
  },
  hangerSvg: {
    marginTop: -11,
    zIndex: 8,
  },
  topImg: {
    width: 118,
    height: 124,
    marginTop: -10,
  },
  topImgCompact: {
    width: 86,
    height: 92,
    marginTop: -10,
  },
  outerImg: {
    width: 124,
    height: 132,
    marginTop: -10,
  },
  outerImgCompact: {
    width: 88,
    height: 96,
    marginTop: -10,
  },
  dressImg: {
    width: 146,
    height: 204,
    marginTop: -10,
  },
  dressImgCompact: {
    width: 108,
    height: 146,
    marginTop: -10,
  },
  ghost: {
    position: 'absolute',
    top: 16,
    width: 82,
    height: 104,
    opacity: 0.16,
    transform: [{ scale: 0.68 }],
    zIndex: 3,
  },
  ghostFocused: {
    opacity: 0.34,
  },
  ghostLeft: { left: -14 },
  ghostRight: { right: -14 },
  ghostImg: {
    width: '100%',
    height: '100%',
  },
  lockPill: {
    position: 'absolute',
    top: 4,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
    shadowColor: '#C98A7E',
    shadowOpacity: 0.45,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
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
