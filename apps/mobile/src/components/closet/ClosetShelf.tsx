import React, { useRef } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resolveGarmentLayer } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';
import { Garment, SwipeLane } from '../../types/models';

interface Props {
  shoes?: Garment;
  bag?: Garment;
  activeZone: SwipeLane;
  isShoesLocked: boolean;
  isBagLocked: boolean;
  interactive: boolean;
  compact?: boolean;
  onSelectZone: (lane: SwipeLane) => void;
  onStepLane: (lane: SwipeLane, dir: -1 | 1) => void;
  onToggleLock: (lane: SwipeLane) => void;
}

const garmentSrc = (g: Garment) =>
  g.imageUrl ? { uri: g.imageUrl } : resolveGarmentLayer(g.svgKey);

export function ClosetShelf({
  shoes,
  bag,
  activeZone,
  isShoesLocked,
  isBagLocked,
  interactive,
  compact = false,
  onSelectZone,
  onStepLane,
  onToggleLock,
}: Props) {
  const lastTapRef = useRef<{ lane: SwipeLane; time: number } | null>(null);

  const handleShelfTap = (lane: 'shoes' | 'bag') => {
    if (!interactive) return;
    const now = Date.now();
    if (
      lastTapRef.current &&
      lastTapRef.current.lane === lane &&
      now - lastTapRef.current.time < 300
    ) {
      lastTapRef.current = null;
      onToggleLock(lane);
      return;
    }
    lastTapRef.current = { lane, time: now };
    if (activeZone === lane) {
      onStepLane(lane, 1);
    } else {
      onSelectZone(lane);
    }
  };

  return (
    <View style={[styles.zone, compact && styles.zoneCompact]}>
      <View style={[styles.itemsRow, compact && styles.itemsRowCompact]}>
        {/* Left: Shoes */}
        <Pressable
          style={({ pressed }) => [styles.slot, pressed && interactive && styles.slotPressed]}
          onPress={() => handleShelfTap('shoes')}
          accessibilityLabel={shoes ? `Calzado: ${shoes.name}` : 'Seleccionar calzado'}
        >
          {shoes ? (
            <Image
              source={garmentSrc(shoes)}
              style={compact ? styles.shoeImgCompact : styles.shoeImg}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.addChip}>
              <Text style={styles.addChipText}>+ Calzado</Text>
            </View>
          )}
          <View style={[styles.shadowOval, { width: compact ? 62 : 82 }]} />
          {isShoesLocked && (
            <Pressable
              style={styles.lockPill}
              onPress={() => onToggleLock('shoes')}
              hitSlop={8}
            >
              <Ionicons name="lock-closed" size={10} color="#FFFFFF" />
            </Pressable>
          )}
          {interactive && activeZone === 'shoes' && <View style={styles.activeDot} />}
        </Pressable>

        {/* Right: Bag */}
        <Pressable
          style={({ pressed }) => [styles.slot, pressed && interactive && styles.slotPressed]}
          onPress={() => handleShelfTap('bag')}
          accessibilityLabel={bag ? `Bolso: ${bag.name}` : 'Añadir bolso'}
        >
          {bag ? (
            <Image
              source={garmentSrc(bag)}
              style={compact ? styles.bagImgCompact : styles.bagImg}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.addChip}>
              <Text style={styles.addChipText}>+ Bolso</Text>
            </View>
          )}
          <View style={[styles.shadowOval, { width: compact ? 46 : 58 }]} />
          {isBagLocked && (
            <Pressable
              style={styles.lockPill}
              onPress={() => onToggleLock('bag')}
              hitSlop={8}
            >
              <Ionicons name="lock-closed" size={10} color="#FFFFFF" />
            </Pressable>
          )}
          {interactive && activeZone === 'bag' && <View style={styles.activeDot} />}
        </Pressable>
      </View>

      {/* Warm oak shelf */}
      <View style={styles.shelfWrap} pointerEvents="none">
        <View style={styles.shelfTop} />
        <View style={styles.shelfFront} />
        <View style={styles.shelfShadow} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    marginTop: 2,
    paddingTop: 4,
    zIndex: 12,
  },
  zoneCompact: {
    marginTop: 0,
  },
  itemsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 30,
    height: 70,
  },
  itemsRowCompact: {
    paddingHorizontal: 28,
    height: 56,
  },
  slot: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  slotPressed: {
    transform: [{ translateY: -2 }],
  },
  shoeImg: {
    width: 108,
    height: 56,
  },
  shoeImgCompact: {
    width: 82,
    height: 44,
  },
  bagImg: {
    width: 68,
    height: 68,
  },
  bagImgCompact: {
    width: 50,
    height: 52,
  },
  addChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255,255,255,0.6)',
    marginBottom: 8,
  },
  addChipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textSecondary,
  },
  shadowOval: {
    height: 6,
    marginTop: -2,
    borderRadius: 9999,
    backgroundColor: 'rgba(24, 24, 26, 0.14)',
  },
  activeDot: {
    position: 'absolute',
    bottom: -14,
    width: 18,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accentPrimary,
  },
  lockPill: {
    position: 'absolute',
    top: -4,
    right: -8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },
  lockText: { fontSize: 9.5 },
  shelfWrap: {
    marginHorizontal: 6,
  },
  shelfTop: {
    height: 4,
    backgroundColor: '#E8DCCB',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  shelfFront: {
    height: 6,
    backgroundColor: '#CBB89E',
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  shelfShadow: {
    marginHorizontal: 10,
    height: 5,
    borderRadius: 5,
    backgroundColor: 'rgba(24, 24, 26, 0.09)',
  },
});
