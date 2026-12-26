import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ClosetBottomRack } from './closet/ClosetBottomRack';
import { ClosetShelf } from './closet/ClosetShelf';
import { ClosetTopMeta } from './closet/ClosetTopMeta';
import { ClosetTopRack } from './closet/ClosetTopRack';
import { ClosetZoneTabs } from './closet/ClosetZoneTabs';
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
  weatherIcon?: string;
  onSelectZone?: (zone: SwipeLane) => void;
  onStepLane?: (lane: SwipeLane, dir: -1 | 1) => void;
  onToggleLock?: (lane: SwipeLane) => void;
  onDisabledBottomPress?: () => void;
}

function getNeighbors(
  garments: Garment[],
  lane: 'torso' | 'legs',
  currentId: string | null
): { prev?: Garment; next?: Garment } {
  const pool =
    lane === 'torso'
      ? garments.filter((g) => g.slot === 'torso' || g.slot === 'dress')
      : garments.filter((g) => g.slot === 'legs');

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
  mood = 'Casual Chic',
  height,
  interactive = false,
  selectedZone = 'torso',
  lockedSlots,
  choreographyKey = 0,
  weatherCondition = '',
  weatherIcon = '☁',
  onSelectZone,
  onStepLane,
  onToggleLock,
  onDisabledBottomPress,
}: Props) {
  const compact = !interactive || (typeof height === 'number' && height < 390);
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

  const isDress = Boolean(dressG);
  const activeZone: SwipeLane = isDress && selectedZone === 'legs' ? 'torso' : selectedZone;

  const topNeighbors = useMemo(
    () => getNeighbors(garments, 'torso', equipped.dress ?? equipped.torso),
    [garments, equipped.dress, equipped.torso]
  );
  const legsNeighbors = useMemo(
    () => getNeighbors(garments, 'legs', equipped.legs),
    [garments, equipped.legs]
  );

  const condLower = weatherCondition.toLowerCase();
  const isRainy = condLower.includes('lluv');
  const isSunny = condLower.includes('sol') || condLower.includes('despej');

  // Dynamic arrow vertical tracking following the active zone
  const targetArrowTop =
    activeZone === 'outer' || activeZone === 'torso'
      ? isDress
        ? 112
        : 76
      : activeZone === 'legs'
        ? 238
        : isDress
          ? 276
          : 332;

  const arrowTopAnim = useRef(new Animated.Value(targetArrowTop)).current;
  useEffect(() => {
    Animated.spring(arrowTopAnim, {
      toValue: targetArrowTop,
      friction: 7,
      tension: 75,
      useNativeDriver: false,
    }).start();
  }, [targetArrowTop, arrowTopAnim]);

  // Brief choreography pill when shuffling looks or changing mood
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
      Animated.delay(440),
      Animated.timing(toastOpacity, { toValue: 0, duration: 210, useNativeDriver: false }),
    ]).start(() => setChoosingToast(false));
  }, [choreographyKey, toastOpacity]);

  const handleSelectZone = (lane: SwipeLane) => {
    if (!interactive) return;
    if (lane === 'legs' && isDress) {
      onDisabledBottomPress?.();
      return;
    }
    onSelectZone?.(lane);
  };

  const handleStep = (lane: SwipeLane, dir: -1 | 1) => {
    if (!interactive) return;
    onStepLane?.(lane, dir);
  };

  const handleLock = (lane: SwipeLane) => {
    if (!interactive) return;
    onToggleLock?.(lane);
  };

  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gs) =>
          interactive && Math.abs(gs.dx) > 16 && Math.abs(gs.dx) > Math.abs(gs.dy) * 1.25,
        onPanResponderRelease: (_, gs) => {
          if (interactive && Math.abs(gs.dx) >= 34) {
            handleStep(activeZone, gs.dx < 0 ? 1 : -1);
          }
        },
      }),
    [interactive, activeZone, onStepLane]
  );

  return (
    <View style={[styles.card, isRainy && styles.cardRainy, compact && styles.cardCompact, height ? { minHeight: height } : null]}>
      {isSunny && <View style={styles.sunBeam} pointerEvents="none" />}

      {choosingToast && (
        <Animated.View pointerEvents="none" style={[styles.choosingPill, { opacity: toastOpacity }]}>
          <Text style={styles.choosingText}>✨ Eligiendo tu look…</Text>
        </Animated.View>
      )}

      {!compact && (
        <ClosetTopMeta
          weatherIcon={weatherIcon}
          mood={mood}
          activeZone={activeZone}
          interactive={interactive}
        />
      )}

      <View style={styles.stage} {...(interactive ? swipeResponder.panHandlers : {})}>
        {/* Dynamic arrows following the active zone */}
        {interactive && (
          <>
            <Animated.View style={[styles.arrowPos, styles.arrowLeft, { top: arrowTopAnim }]}>
              <Pressable
                style={({ pressed }) => [styles.arrowBtn, pressed && styles.arrowPressed]}
                onPress={() => handleStep(activeZone, -1)}
                hitSlop={10}
                accessibilityLabel="Anterior"
              >
                <Ionicons name="chevron-back" size={17} color={colors.textPrimary} />
              </Pressable>
            </Animated.View>
            <Animated.View style={[styles.arrowPos, styles.arrowRight, { top: arrowTopAnim }]}>
              <Pressable
                style={({ pressed }) => [styles.arrowBtn, pressed && styles.arrowPressed]}
                onPress={() => handleStep(activeZone, 1)}
                hitSlop={10}
                accessibilityLabel="Siguiente"
              >
                <Ionicons name="chevron-forward" size={17} color={colors.textPrimary} />
              </Pressable>
            </Animated.View>
          </>
        )}

        <ClosetTopRack
          torso={torsoG}
          dress={dressG}
          outer={outerG}
          prevTop={topNeighbors.prev}
          nextTop={topNeighbors.next}
          activeZone={activeZone}
          isTopLocked={Boolean(lockedSlots?.has('torso'))}
          isOuterLocked={Boolean(lockedSlots?.has('outer'))}
          interactive={interactive}
          compact={compact}
          choreographyKey={choreographyKey}
          onSelectZone={handleSelectZone}
          onStepLane={handleStep}
          onToggleLock={handleLock}
        />

        <ClosetBottomRack
          legs={legsG}
          prevLegs={legsNeighbors.prev}
          nextLegs={legsNeighbors.next}
          hidden={isDress}
          activeZone={activeZone}
          isLocked={Boolean(lockedSlots?.has('legs'))}
          interactive={interactive}
          compact={compact}
          choreographyKey={choreographyKey}
          onSelectZone={handleSelectZone}
          onStepLane={handleStep}
          onToggleLock={handleLock}
        />

        <ClosetShelf
          shoes={shoesG}
          bag={bagG}
          activeZone={activeZone}
          isShoesLocked={Boolean(lockedSlots?.has('shoes'))}
          isBagLocked={Boolean(lockedSlots?.has('bag'))}
          interactive={interactive}
          compact={compact}
          onSelectZone={handleSelectZone}
          onStepLane={handleStep}
          onToggleLock={handleLock}
        />
      </View>

      {interactive && (
        <ClosetZoneTabs
          activeZone={activeZone}
          lockedSlots={lockedSlots}
          isDress={isDress}
          onSelectZone={handleSelectZone}
          onDisabledBottomPress={onDisabledBottomPress}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    paddingTop: 14,
    paddingHorizontal: 10,
    paddingBottom: 12,
    backgroundColor: '#F1EBE1',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 26,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
  },
  cardRainy: {
    backgroundColor: '#ECE8E1',
  },
  cardCompact: {
    borderWidth: 0,
    borderRadius: 0,
    paddingTop: 10,
    paddingBottom: 10,
    justifyContent: 'center',
  },
  sunBeam: {
    position: 'absolute',
    top: -40,
    left: -20,
    width: 240,
    height: 360,
    backgroundColor: 'rgba(255, 250, 236, 0.36)',
    transform: [{ rotate: '-22deg' }],
    borderRadius: 120,
  },
  choosingPill: {
    position: 'absolute',
    top: 46,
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
  stage: {
    position: 'relative',
    justifyContent: 'space-between',
  },
  arrowPos: {
    position: 'absolute',
    zIndex: 35,
  },
  arrowLeft: { left: 0 },
  arrowRight: { right: 0 },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#18181A',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  arrowPressed: {
    transform: [{ scale: 0.92 }],
    backgroundColor: '#FFFFFF',
  },
});
