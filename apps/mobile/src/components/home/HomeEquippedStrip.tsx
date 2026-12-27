import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Garment, SwipeLane } from '../../types/models';
import { GarmentIllustration } from '../GarmentIllustration';

const LOCKABLE_LANES: ReadonlyArray<string> = ['outer', 'torso', 'legs', 'shoes', 'bag'];

interface HomeEquippedStripProps {
  equippedGarments: Garment[];
  lockedSlots: Set<string>;
  onOpenCloset: () => void;
  onOpenGarment: (id: string) => void;
  onToggleLock: (lane: SwipeLane) => void;
}

export function HomeEquippedStrip({
  equippedGarments,
  lockedSlots,
  onOpenCloset,
  onOpenGarment,
  onToggleLock,
}: HomeEquippedStripProps) {
  return (
    <View>
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Prendas de este look</Text>
        <Pressable onPress={onOpenCloset}>
          <Text style={styles.sectionLink}>Ver armario ›</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.eqStrip}
      >
        {equippedGarments.map((g) => {
          const laneKey = (g.slot === 'dress' ? 'torso' : g.slot) as SwipeLane;
          const canLock = LOCKABLE_LANES.includes(laneKey);
          const isLocked = canLock && lockedSlots.has(laneKey);
          return (
            <Pressable
              key={g.id}
              style={[styles.eqCard, isLocked && styles.eqCardLocked]}
              onPress={() => onOpenGarment(g.id)}
            >
              {canLock && (
                <Pressable
                  style={[styles.lockBtn, isLocked && styles.lockBtnActive]}
                  onPress={(e) => {
                    e.stopPropagation();
                    onToggleLock(laneKey);
                  }}
                  hitSlop={6}
                >
                  <Ionicons
                    name={isLocked ? 'lock-closed' : 'lock-open-outline'}
                    size={11}
                    color={isLocked ? '#FFFFFF' : colors.textSecondary}
                  />
                </Pressable>
              )}
              <View style={styles.eqThumb}>
                <GarmentIllustration svgKey={g.svgKey} imageUrl={g.imageUrl} size={56} />
              </View>
              <Text style={styles.eqName} numberOfLines={1}>
                {g.name}
              </Text>
              <Text style={styles.eqMeta}>{g.color}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: { fontFamily: fonts.editorial, fontSize: 19, color: colors.textPrimary },
  sectionLink: { fontFamily: fonts.uiBold, fontSize: 12, color: colors.accentPrimaryHover },
  eqStrip: { paddingHorizontal: 18, gap: 10 },
  eqCard: {
    width: 112,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    padding: 10,
    position: 'relative',
  },
  eqCardLocked: { borderColor: colors.accentPrimary, backgroundColor: colors.accentCardBg },
  lockBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  lockBtnActive: { backgroundColor: colors.accentPrimary },
  eqThumb: { height: 62, alignItems: 'center', justifyContent: 'center' },
  eqName: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.textPrimary, marginTop: 4 },
  eqMeta: { fontFamily: fonts.ui, fontSize: 10, color: colors.textSecondary },
});
