import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resolveGarmentLayer } from '../lib/fashionAssets';
import { colors, fonts, radii } from '../theme/tokens';
import { EquippedMap, Garment, SwipeLane } from '../types/models';

interface Props {
  equipped: EquippedMap;
  garments: Garment[];
  mood?: string;
  height?: number;
  interactive?: boolean;
  selectedZone?: SwipeLane;
  lockedSlots?: Set<string>;
  choreographyKey?: number;
  weatherCondition?: string;
  onSelectZone?: (zone: SwipeLane) => void;
  onStepLane?: (lane: SwipeLane, dir: -1 | 1) => void;
  onToggleLock?: (lane: SwipeLane) => void;
}

function BoutiqueHanger({
  selected,
  locked,
  compact = false,
  onLockPress,
}: {
  selected?: boolean;
  locked?: boolean;
  compact?: boolean;
  onLockPress?: () => void;
}) {
  const hookColor = selected ? colors.accentPrimary : '#8D7B67';
  const armWidth = compact ? 38 : 48;
  return (
    <View style={styles.hangerWrap}>
      <View style={[styles.hangerHook, { borderColor: hookColor }]} pointerEvents="none" />
      <View style={[styles.hangerNeck, { backgroundColor: hookColor }]} pointerEvents="none" />
      <View style={styles.hangerArmsRow} pointerEvents="none">
        <View
          style={[
            styles.hangerArm,
            styles.hangerArmLeft,
            { width: armWidth, backgroundColor: hookColor },
          ]}
        />
        <View
          style={[
            styles.hangerArm,
            styles.hangerArmRight,
            { width: armWidth, backgroundColor: hookColor },
          ]}
        />
      </View>
      {locked && (
        <Pressable
          style={styles.hangerLockBadge}
          onPress={onLockPress}
          hitSlop={8}
          accessibilityLabel="Desbloquear prenda"
        >
          <Text style={{ fontSize: 8 }}>🔒</Text>
        </Pressable>
      )}
    </View>
  );
}

function RailClips({
  selected,
  locked,
  onLockPress,
}: {
  selected?: boolean;
  locked?: boolean;
  onLockPress?: () => void;
}) {
  const clipColor = selected ? colors.accentPrimary : '#9C8A75';
  return (
    <View style={styles.clipsWrap}>
      <View style={[styles.clip, { backgroundColor: clipColor }]} pointerEvents="none">
        <View style={styles.clipJaw} />
      </View>
      <View style={[styles.clip, { backgroundColor: clipColor }]} pointerEvents="none">
        <View style={styles.clipJaw} />
      </View>
      {locked && (
        <Pressable
          style={styles.clipLockBadge}
          onPress={onLockPress}
          hitSlop={8}
          accessibilityLabel="Desbloquear prenda"
        >
          <Text style={{ fontSize: 8 }}>🔒</Text>
        </Pressable>
      )}
    </View>
  );
}

function AnimatedGarmentSlot({
  itemKey,
  dir,
  delayMs = 0,
  choreographyKey = 0,
  swing = true,
  selected = false,
  dragX,
  style,
  children,
}: {
  itemKey: string;
  dir: -1 | 1;
  delayMs?: number;
  choreographyKey?: number;
  swing?: boolean;
  selected?: boolean;
  dragX?: Animated.Value;
  style?: any;
  children: React.ReactNode;
}) {
  const entryX = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const focusScale = useRef(new Animated.Value(selected ? 1.035 : 1)).current;
  const mountedRef = useRef(false);

  useEffect(() => {
    Animated.spring(focusScale, {
      toValue: selected ? 1.035 : 1,
      friction: 8,
      tension: 90,
      useNativeDriver: false,
    }).start();
  }, [selected, focusScale]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    entryX.stopAnimation();
    sway.stopAnimation();
    opacity.stopAnimation();

    entryX.setValue(dir * 68);
    sway.setValue(swing ? dir : 0);
    opacity.setValue(0.32);

    const anims: Animated.CompositeAnimation[] = [
      Animated.spring(entryX, {
        toValue: 0,
        friction: 7,
        tension: 66,
        useNativeDriver: false,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ];

    if (swing) {
      anims.push(
        Animated.spring(sway, {
          toValue: 0,
          friction: 4.5,
          tension: 44,
          useNativeDriver: false,
        })
      );
    }

    const run = Animated.parallel(anims);
    if (delayMs > 0) {
      const timer = setTimeout(() => run.start(), delayMs);
      return () => clearTimeout(timer);
    }
    run.start();
  }, [itemKey, choreographyKey, dir, delayMs, swing, entryX, sway, opacity]);

  const combinedX = dragX ? Animated.add(entryX, dragX) : entryX;
  const dragTilt = dragX
    ? dragX.interpolate({
        inputRange: [-90, 0, 90],
        outputRange: [-0.9, 0, 0.9],
        extrapolate: 'clamp',
      })
    : new Animated.Value(0);
  const totalSway = swing ? Animated.add(sway, dragTilt) : sway;
  const rotate = totalSway.interpolate({
    inputRange: [-1.8, 1.8],
    outputRange: ['-8deg', '8deg'],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: swing
            ? [{ translateX: combinedX }, { rotate }, { scale: focusScale }]
            : [{ translateX: combinedX }, { scale: focusScale }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

function DragTier({
  lane,
  enabled,
  dragX,
  style,
  onSwipe,
  children,
}: {
  lane: SwipeLane;
  enabled: boolean;
  dragX: Animated.Value;
  style?: any;
  onSwipe: (lane: SwipeLane, dir: -1 | 1) => void;
  children?: React.ReactNode;
}) {
  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gs) =>
          enabled && Math.abs(gs.dx) > 8 && Math.abs(gs.dx) > Math.abs(gs.dy) * 1.15,
        onPanResponderMove: (_, gs) => {
          const clamped = Math.max(-86, Math.min(86, gs.dx * 0.65));
          dragX.setValue(clamped);
        },
        onPanResponderRelease: (_, gs) => {
          if (enabled && Math.abs(gs.dx) >= 28) {
            dragX.setValue(0);
            onSwipe(lane, gs.dx < 0 ? 1 : -1);
          } else {
            Animated.spring(dragX, {
              toValue: 0,
              friction: 6,
              tension: 85,
              useNativeDriver: false,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragX, {
            toValue: 0,
            friction: 6,
            tension: 85,
            useNativeDriver: false,
          }).start();
        },
      }),
    [enabled, lane, dragX, onSwipe]
  );

  return (
    <View style={style} {...(enabled ? responder.panHandlers : {})}>
      {children}
    </View>
  );
}

function FloatingLabel({ garment, visible }: { garment?: Garment; visible: boolean }) {
  if (!visible || !garment) return null;
  const usesText = `${garment.wearCount} uso${garment.wearCount === 1 ? '' : 's'}`;
  return (
    <View style={styles.floatingTag} pointerEvents="none">
      <Text style={styles.floatingTagName} numberOfLines={1}>
        {garment.name}
      </Text>
      <Text style={styles.floatingTagMeta}>{usesText}</Text>
    </View>
  );
}

function getNeighborGarments(
  garments: Garment[],
  lane: SwipeLane,
  currentId: string | null
): { prev?: Garment; next?: Garment } {
  const pool =
    lane === 'outer'
      ? garments.filter((g) => g.slot === 'outer')
      : lane === 'torso'
        ? garments.filter((g) => g.slot === 'torso' || g.slot === 'dress')
        : garments.filter((g) => g.slot === lane);

  if (pool.length <= 1) return {};
  const idx = Math.max(0, pool.findIndex((g) => g.id === currentId));
  return {
    prev: pool[(idx - 1 + pool.length) % pool.length],
    next: pool[(idx + 1) % pool.length],
  };
}

export function ClosetStage({
  equipped,
  garments,
  height = 466,
  interactive = false,
  selectedZone = 'torso',
  lockedSlots,
  choreographyKey = 0,
  weatherCondition = '',
  onSelectZone,
  onStepLane,
  onToggleLock,
}: Props) {
  const lastDirRef = useRef<-1 | 1>(1);
  const lastTapRef = useRef<{ lane: SwipeLane; time: number } | null>(null);

  const dragTopX = useRef(new Animated.Value(0)).current;
  const dragLegsX = useRef(new Animated.Value(0)).current;
  const dragShoesX = useRef(new Animated.Value(0)).current;

  const [choosingToast, setChoosingToast] = useState(false);
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const prevChoreoRef = useRef(choreographyKey);

  useEffect(() => {
    if (choreographyKey === prevChoreoRef.current) return;
    prevChoreoRef.current = choreographyKey;
    setChoosingToast(true);
    toastOpacity.setValue(0);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 150, useNativeDriver: false }),
      Animated.delay(450),
      Animated.timing(toastOpacity, { toValue: 0, duration: 220, useNativeDriver: false }),
    ]).start(() => setChoosingToast(false));
  }, [choreographyKey, toastOpacity]);

  const byId = useMemo(() => {
    const map = new Map<string, Garment>();
    garments.forEach((g) => map.set(g.id, g));
    return map;
  }, [garments]);

  const outerG = equipped.outer ? byId.get(equipped.outer) : undefined;
  const dressG = equipped.dress ? byId.get(equipped.dress) : undefined;
  const torsoG = equipped.torso ? byId.get(equipped.torso) : undefined;
  const legsG = equipped.legs ? byId.get(equipped.legs) : undefined;
  const shoesG = equipped.shoes ? byId.get(equipped.shoes) : undefined;
  const bagG = equipped.bag ? byId.get(equipped.bag) : undefined;

  const isSkirt = legsG?.svgKey === 'skirt_pleated';
  const hasDress = Boolean(dressG);
  const hasOuter = Boolean(outerG);

  const condLower = weatherCondition.toLowerCase();
  const isRainy = condLower.includes('lluv');
  const isSunny = condLower.includes('sol') || condLower.includes('despej');

  const topSwipeLane: SwipeLane = selectedZone === 'outer' ? 'outer' : 'torso';
  const topNeighbors = useMemo(
    () =>
      getNeighborGarments(
        garments,
        topSwipeLane,
        topSwipeLane === 'outer' ? equipped.outer : equipped.dress ?? equipped.torso
      ),
    [garments, topSwipeLane, equipped.outer, equipped.dress, equipped.torso]
  );
  const legsNeighbors = useMemo(
    () => getNeighborGarments(garments, 'legs', equipped.legs),
    [garments, equipped.legs]
  );

  const handleStep = (lane: SwipeLane, dir: -1 | 1) => {
    lastDirRef.current = dir;
    onStepLane?.(lane, dir);
  };

  const handleGarmentPress = (lane: SwipeLane) => {
    if (!interactive) return;
    const now = Date.now();
    if (
      onToggleLock &&
      lastTapRef.current &&
      lastTapRef.current.lane === lane &&
      now - lastTapRef.current.time < 300
    ) {
      lastTapRef.current = null;
      onToggleLock(lane);
      return;
    }
    lastTapRef.current = { lane, time: now };
    onSelectZone?.(lane);
  };

  const renderSource = (g: Garment) =>
    g.imageUrl ? { uri: g.imageUrl } : resolveGarmentLayer(g.svgKey);

  const activeZoneLabel: Record<SwipeLane, string> = {
    outer: 'abrigo',
    torso: 'top',
    legs: 'prenda inferior',
    shoes: 'calzado',
  };

  return (
    <View style={[styles.root, isRainy && styles.rootRainy, { height }]}>
      {/* Subtle diagonal daylight beam for sunny weather */}
      {isSunny && <View style={styles.sunBeam} pointerEvents="none" />}

      {/* Warm architectural boutique closet alcove */}
      <View style={styles.cornice} />
      <View style={[styles.stile, styles.stileLeft]} />
      <View style={[styles.stile, styles.stileRight]} />
      <View style={styles.backPanelShadow} />

      {/* Subtle choreography banner when picking a new look */}
      {choosingToast && (
        <Animated.View
          pointerEvents="none"
          style={[styles.choosingPill, { opacity: toastOpacity }]}
        >
          <Text style={styles.choosingText}>✨ Eligiendo tu look…</Text>
        </Animated.View>
      )}

      {/* ---------------- TIER 1: Top Brass Rod & Hangers ---------------- */}
      <View style={styles.topRodWrap} pointerEvents="none">
        <View style={styles.rodBracketLeft} />
        <View style={styles.topRod}>
          <View style={styles.rodHighlight} />
        </View>
        <View style={styles.rodBracketRight} />
      </View>

      <DragTier
        lane={topSwipeLane}
        enabled={interactive}
        dragX={dragTopX}
        style={styles.topTier}
        onSwipe={handleStep}
      >
        {/* Neighbor previews peeking on rail edges */}
        {interactive && topNeighbors.prev && (
          <View style={[styles.peekItem, styles.peekLeft]} pointerEvents="none">
            <BoutiqueHanger compact />
            <Image
              source={renderSource(topNeighbors.prev)}
              style={styles.peekImg}
              resizeMode="contain"
            />
          </View>
        )}
        {interactive && topNeighbors.next && (
          <View style={[styles.peekItem, styles.peekRight]} pointerEvents="none">
            <BoutiqueHanger compact />
            <Image
              source={renderSource(topNeighbors.next)}
              style={styles.peekImg}
              resizeMode="contain"
            />
          </View>
        )}

        {/* Outer / Coat Hanger */}
        {outerG ? (
          <AnimatedGarmentSlot
            itemKey={outerG.id}
            dir={lastDirRef.current}
            delayMs={80}
            choreographyKey={choreographyKey}
            swing
            selected={interactive && selectedZone === 'outer'}
            dragX={selectedZone === 'outer' ? dragTopX : undefined}
            style={[
              styles.hangItem,
              hasDress ? styles.outerWithDress : styles.outerSlot,
            ]}
          >
            <Pressable
              style={styles.garmentTouch}
              onPress={() => handleGarmentPress('outer')}
              accessibilityLabel={`Abrigo: ${outerG.name}`}
            >
              <BoutiqueHanger
                selected={interactive && selectedZone === 'outer'}
                locked={lockedSlots?.has('outer')}
                compact
                onLockPress={() => onToggleLock?.('outer')}
              />
              <View style={styles.outerFrame}>
                <Image
                  source={renderSource(outerG)}
                  style={styles.garmentImg}
                  resizeMode="contain"
                />
              </View>
              <FloatingLabel garment={outerG} visible={interactive && selectedZone === 'outer'} />
            </Pressable>
          </AnimatedGarmentSlot>
        ) : (
          interactive &&
          selectedZone === 'outer' && (
            <View style={styles.emptyOuterWrap} pointerEvents="none">
              <BoutiqueHanger selected compact />
              <View style={styles.emptyOuterTag}>
                <Text style={styles.emptyOuterText}>Sin capa{'\n'}usa ‹ ›</Text>
              </View>
            </View>
          )
        )}

        {/* Primary Torso / Dress Hanger */}
        {dressG ? (
          <AnimatedGarmentSlot
            itemKey={dressG.id}
            dir={lastDirRef.current}
            delayMs={0}
            choreographyKey={choreographyKey}
            swing
            selected={interactive && selectedZone === 'torso'}
            dragX={selectedZone !== 'outer' ? dragTopX : undefined}
            style={[
              styles.hangItem,
              hasOuter ? styles.dressWithOuter : styles.dressCentered,
            ]}
          >
            <Pressable
              style={styles.garmentTouch}
              onPress={() => handleGarmentPress('torso')}
              accessibilityLabel={`Vestido: ${dressG.name}`}
            >
              <BoutiqueHanger
                selected={interactive && selectedZone === 'torso'}
                locked={lockedSlots?.has('torso')}
                onLockPress={() => onToggleLock?.('torso')}
              />
              <View style={styles.dressFrame}>
                <Image
                  source={renderSource(dressG)}
                  style={styles.garmentImg}
                  resizeMode="contain"
                />
              </View>
              <FloatingLabel garment={dressG} visible={interactive && selectedZone === 'torso'} />
            </Pressable>
          </AnimatedGarmentSlot>
        ) : (
          torsoG && (
            <AnimatedGarmentSlot
              itemKey={torsoG.id}
              dir={lastDirRef.current}
              delayMs={0}
              choreographyKey={choreographyKey}
              swing
              selected={interactive && selectedZone === 'torso'}
              dragX={selectedZone !== 'outer' ? dragTopX : undefined}
              style={[
                styles.hangItem,
                hasOuter ? styles.torsoWithOuter : styles.torsoCentered,
              ]}
            >
              <Pressable
                style={styles.garmentTouch}
                onPress={() => handleGarmentPress('torso')}
                accessibilityLabel={`Top: ${torsoG.name}`}
              >
                <BoutiqueHanger
                  selected={interactive && selectedZone === 'torso'}
                  locked={lockedSlots?.has('torso')}
                  onLockPress={() => onToggleLock?.('torso')}
                />
                <View style={styles.torsoFrame}>
                  <Image
                    source={renderSource(torsoG)}
                    style={styles.garmentImg}
                    resizeMode="contain"
                  />
                </View>
                <FloatingLabel garment={torsoG} visible={interactive && selectedZone === 'torso'} />
              </Pressable>
            </AnimatedGarmentSlot>
          )
        )}
      </DragTier>

      {/* ---------------- TIER 2: Lower Pants / Skirt Rail ---------------- */}
      {!hasDress && (
        <>
          <View style={styles.lowerRodWrap} pointerEvents="none">
            <View style={styles.lowerRodBracketLeft} />
            <View style={styles.lowerRod}>
              <View style={styles.rodHighlight} />
            </View>
            <View style={styles.lowerRodBracketRight} />
          </View>

          <DragTier
            lane="legs"
            enabled={interactive}
            dragX={dragLegsX}
            style={styles.legsTier}
            onSwipe={handleStep}
          >
            {interactive && legsNeighbors.prev && (
              <View style={[styles.peekLegs, styles.peekLeft]} pointerEvents="none">
                <Image
                  source={renderSource(legsNeighbors.prev)}
                  style={styles.peekImg}
                  resizeMode="contain"
                />
              </View>
            )}
            {interactive && legsNeighbors.next && (
              <View style={[styles.peekLegs, styles.peekRight]} pointerEvents="none">
                <Image
                  source={renderSource(legsNeighbors.next)}
                  style={styles.peekImg}
                  resizeMode="contain"
                />
              </View>
            )}

            {legsG && (
              <AnimatedGarmentSlot
                itemKey={legsG.id}
                dir={lastDirRef.current}
                delayMs={155}
                choreographyKey={choreographyKey}
                swing
                selected={interactive && selectedZone === 'legs'}
                dragX={dragLegsX}
                style={[styles.legsItem, isSkirt ? styles.skirtSize : styles.pantsSize]}
              >
                <Pressable
                  style={styles.garmentTouch}
                  onPress={() => handleGarmentPress('legs')}
                  accessibilityLabel={`Inferior: ${legsG.name}`}
                >
                  <RailClips
                    selected={interactive && selectedZone === 'legs'}
                    locked={lockedSlots?.has('legs')}
                    onLockPress={() => onToggleLock?.('legs')}
                  />
                  <View style={styles.legsFrame}>
                    <Image
                      source={renderSource(legsG)}
                      style={styles.garmentImg}
                      resizeMode="contain"
                    />
                  </View>
                  <FloatingLabel garment={legsG} visible={interactive && selectedZone === 'legs'} />
                </Pressable>
              </AnimatedGarmentSlot>
            )}
          </DragTier>
        </>
      )}

      {/* ---------------- TIER 3: Warm Wood Shelf (Shoes + Bag) ---------------- */}
      <View style={styles.shelfPlankWrap} pointerEvents="none">
        <View style={styles.shelfTopFace} />
        <View style={styles.shelfFrontEdge} />
        <View style={styles.shelfShadow} />
      </View>

      <DragTier
        lane="shoes"
        enabled={interactive}
        dragX={dragShoesX}
        style={styles.shelfTier}
        onSwipe={handleStep}
      >
        {shoesG && (
          <AnimatedGarmentSlot
            itemKey={shoesG.id}
            dir={lastDirRef.current}
            delayMs={230}
            choreographyKey={choreographyKey}
            swing={false}
            selected={interactive && selectedZone === 'shoes'}
            dragX={dragShoesX}
            style={[styles.shoesSlot, bagG ? styles.shoesWithBag : styles.shoesCentered]}
          >
            <Pressable
              style={styles.shelfItemTouch}
              onPress={() => handleGarmentPress('shoes')}
              accessibilityLabel={`Calzado: ${shoesG.name}`}
            >
              <View style={styles.shoesFrame}>
                <Image
                  source={renderSource(shoesG)}
                  style={styles.garmentImg}
                  resizeMode="contain"
                />
              </View>
              {lockedSlots?.has('shoes') && (
                <Pressable
                  style={styles.shelfLockBadge}
                  onPress={() => onToggleLock?.('shoes')}
                  hitSlop={8}
                >
                  <Text style={{ fontSize: 8 }}>🔒</Text>
                </Pressable>
              )}
              <View style={styles.contactShadow} />
              {interactive && selectedZone === 'shoes' && (
                <View style={styles.shoesSelectedDot} />
              )}
            </Pressable>
          </AnimatedGarmentSlot>
        )}

        {bagG && (
          <AnimatedGarmentSlot
            itemKey={bagG.id}
            dir={lastDirRef.current}
            delayMs={270}
            choreographyKey={choreographyKey}
            swing={false}
            style={styles.bagSlot}
          >
            <View style={styles.shelfItemTouch}>
              <Image
                source={renderSource(bagG)}
                style={styles.garmentImg}
                resizeMode="contain"
              />
              <View style={styles.bagShadow} />
            </View>
          </AnimatedGarmentSlot>
        )}
      </DragTier>

      {/* Crisp icon arrows (no text caret artifacts on web) */}
      {interactive && (
        <>
          <Pressable
            style={({ pressed }) => [styles.arrowBtn, styles.arrowLeft, pressed && styles.arrowPressed]}
            onPress={() => handleStep(selectedZone, -1)}
            hitSlop={10}
            accessibilityLabel={`Anterior ${activeZoneLabel[selectedZone]}`}
          >
            <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.arrowBtn, styles.arrowRight, pressed && styles.arrowPressed]}
            onPress={() => handleStep(selectedZone, 1)}
            hitSlop={10}
            accessibilityLabel={`Siguiente ${activeZoneLabel[selectedZone]}`}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.textPrimary} />
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#F4EDE4',
    overflow: 'hidden',
  },
  rootRainy: {
    backgroundColor: '#EEEAE3',
  },
  sunBeam: {
    position: 'absolute',
    top: -40,
    left: -20,
    width: 240,
    height: 360,
    backgroundColor: 'rgba(255, 250, 236, 0.42)',
    transform: [{ rotate: '-22deg' }],
    borderRadius: 120,
  },
  cornice: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 14,
    backgroundColor: '#E7DCCE',
    borderBottomWidth: 1,
    borderBottomColor: '#D6C7B5',
  },
  stile: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 12,
    backgroundColor: '#EBE1D4',
    zIndex: 2,
  },
  stileLeft: {
    left: 0,
    borderRightWidth: 1,
    borderRightColor: '#DED1C1',
  },
  stileRight: {
    right: 0,
    borderLeftWidth: 1,
    borderLeftColor: '#DED1C1',
  },
  backPanelShadow: {
    position: 'absolute',
    top: 14,
    left: 12,
    right: 12,
    height: 22,
    backgroundColor: 'rgba(130, 108, 86, 0.06)',
  },

  choosingPill: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    zIndex: 90,
    backgroundColor: 'rgba(24, 24, 26, 0.86)',
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  choosingText: {
    color: '#FFFFFF',
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
  },

  /* Brass horizontal rails */
  topRodWrap: {
    position: 'absolute',
    top: 54,
    left: 12,
    right: 12,
    height: 12,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 8,
  },
  lowerRodWrap: {
    position: 'absolute',
    top: 210,
    left: 34,
    right: 34,
    height: 10,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 8,
  },
  topRod: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C6B49E',
    overflow: 'hidden',
    shadowColor: '#4B3C2E',
    shadowOpacity: 0.22,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  lowerRod: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#C6B49E',
    overflow: 'hidden',
    shadowColor: '#4B3C2E',
    shadowOpacity: 0.16,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  rodHighlight: {
    position: 'absolute',
    top: 1,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#F6F0E8',
    opacity: 0.78,
  },
  rodBracketLeft: { width: 8, height: 12, borderRadius: 2, backgroundColor: '#9C8A75' },
  rodBracketRight: { width: 8, height: 12, borderRadius: 2, backgroundColor: '#9C8A75' },
  lowerRodBracketLeft: { width: 5, height: 9, borderRadius: 2, backgroundColor: '#9C8A75' },
  lowerRodBracketRight: { width: 5, height: 9, borderRadius: 2, backgroundColor: '#9C8A75' },

  /* Tightly seated hangers */
  hangerWrap: {
    alignItems: 'center',
    height: 26,
    marginBottom: -10,
    zIndex: 10,
  },
  hangerHook: {
    width: 11,
    height: 12,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderWidth: 2,
    borderBottomWidth: 0,
    backgroundColor: 'transparent',
  },
  hangerNeck: { width: 2, height: 4, marginTop: -1 },
  hangerArmsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginTop: 1,
  },
  hangerArm: { height: 2.5, borderRadius: 2 },
  hangerArmLeft: { transform: [{ rotate: '-20deg' }, { translateX: 4 }] },
  hangerArmRight: { transform: [{ rotate: '20deg' }, { translateX: -4 }] },
  hangerLockBadge: {
    position: 'absolute',
    right: -14,
    top: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Clips for lower pants rail */
  clipsWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 44,
    marginBottom: -4,
    zIndex: 12,
  },
  clip: {
    width: 8,
    height: 13,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 1,
  },
  clipJaw: {
    width: 6,
    height: 3,
    borderRadius: 1,
    backgroundColor: '#F6F0E8',
    opacity: 0.7,
  },
  clipLockBadge: {
    position: 'absolute',
    right: -16,
    top: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Tiers */
  topTier: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    height: 182,
    zIndex: 20,
  },
  peekItem: {
    position: 'absolute',
    top: 4,
    width: 68,
    height: 92,
    opacity: 0.2,
    transform: [{ scale: 0.76 }],
    alignItems: 'center',
    zIndex: 10,
  },
  peekLegs: {
    position: 'absolute',
    top: 18,
    width: 66,
    height: 94,
    opacity: 0.18,
    transform: [{ scale: 0.76 }],
    zIndex: 10,
  },
  peekLeft: { left: -24 },
  peekRight: { right: -24 },
  peekImg: { width: '100%', height: '100%' },

  hangItem: {
    position: 'absolute',
    top: 0,
    alignItems: 'center',
  },
  outerSlot: { left: 22, width: 138, height: 150, zIndex: 22 },
  outerWithDress: { left: 18, width: 132, height: 154, zIndex: 22 },
  torsoWithOuter: { right: 20, width: 132, height: 140, zIndex: 20 },
  torsoCentered: {
    alignSelf: 'center',
    left: '50%',
    marginLeft: -76,
    width: 152,
    height: 148,
    zIndex: 20,
  },
  dressCentered: {
    alignSelf: 'center',
    left: '50%',
    marginLeft: -90,
    width: 180,
    height: 266,
    zIndex: 21,
  },
  dressWithOuter: { right: 16, width: 168, height: 256, zIndex: 21 },
  garmentTouch: { width: '100%', height: '100%', alignItems: 'center' },
  outerFrame: { width: '100%', height: 128 },
  torsoFrame: { width: '100%', height: 122 },
  dressFrame: { width: '100%', height: 236 },
  legsFrame: { width: '100%', flex: 1 },
  shoesFrame: { width: '100%', height: '100%' },
  garmentImg: { width: '100%', height: '100%' },

  floatingTag: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.85)',
    maxWidth: 160,
  },
  floatingTagName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 9.5,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  floatingTagMeta: {
    fontFamily: fonts.uiMedium,
    fontSize: 9,
    color: colors.accentPrimaryHover,
  },

  emptyOuterWrap: {
    position: 'absolute',
    left: 28,
    top: 0,
    width: 112,
    alignItems: 'center',
    opacity: 0.72,
  },
  emptyOuterTag: {
    marginTop: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderStyle: 'dashed',
  },
  emptyOuterText: {
    fontFamily: fonts.uiMedium,
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 13,
  },

  /* Tier 2: Pants / Skirt hanging */
  legsTier: {
    position: 'absolute',
    top: 209,
    left: 34,
    right: 34,
    height: 152,
    alignItems: 'center',
    zIndex: 18,
  },
  legsItem: { alignItems: 'center' },
  pantsSize: { width: 140, height: 142 },
  skirtSize: { width: 146, height: 126 },

  /* Tier 3: Floating oak shelf */
  shelfPlankWrap: {
    position: 'absolute',
    bottom: 58,
    left: 24,
    right: 24,
    height: 18,
    zIndex: 10,
  },
  shelfTopFace: {
    height: 6,
    backgroundColor: '#E9DCCB',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  shelfFrontEdge: {
    height: 7,
    backgroundColor: '#D6C4AC',
    borderBottomWidth: 1,
    borderBottomColor: '#C1AD94',
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  shelfShadow: {
    marginHorizontal: 8,
    height: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(75, 58, 42, 0.12)',
  },

  shelfTier: {
    position: 'absolute',
    bottom: 69,
    left: 28,
    right: 28,
    height: 82,
    zIndex: 25,
  },
  shoesSlot: { position: 'absolute', bottom: 0, height: 64 },
  shoesWithBag: { left: '22%', width: 118 },
  shoesCentered: { left: '50%', marginLeft: -62, width: 124 },
  bagSlot: { position: 'absolute', right: 22, bottom: 1, width: 74, height: 80 },
  shelfItemTouch: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  contactShadow: {
    position: 'absolute',
    bottom: -1,
    width: '72%',
    height: 5,
    borderRadius: 4,
    backgroundColor: 'rgba(62, 46, 32, 0.16)',
  },
  bagShadow: {
    position: 'absolute',
    bottom: -1,
    width: '66%',
    height: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(62, 46, 32, 0.16)',
  },
  shelfLockBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shoesSelectedDot: {
    position: 'absolute',
    bottom: -8,
    width: 18,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accentPrimary,
  },

  /* Navigation arrows */
  arrowBtn: {
    position: 'absolute',
    top: '44%',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#18181A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    zIndex: 80,
  },
  arrowLeft: { left: 16 },
  arrowRight: { right: 16 },
  arrowPressed: {
    transform: [{ scale: 0.9 }],
    backgroundColor: '#FFFFFF',
  },
});
