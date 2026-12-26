import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii } from '../../theme/tokens';
import { SwipeLane } from '../../types/models';

const TABS: ReadonlyArray<{ key: SwipeLane; label: string }> = [
  { key: 'outer', label: 'Abrigo' },
  { key: 'torso', label: 'Top' },
  { key: 'legs', label: 'Inferior' },
  { key: 'shoes', label: 'Calzado' },
  { key: 'bag', label: 'Bolso' },
];

interface Props {
  activeZone: SwipeLane;
  lockedSlots?: Set<string>;
  isDress: boolean;
  onSelectZone: (lane: SwipeLane) => void;
  onDisabledBottomPress?: () => void;
}

export function ClosetZoneTabs({
  activeZone,
  lockedSlots,
  isDress,
  onSelectZone,
  onDisabledBottomPress,
}: Props) {
  return (
    <View style={styles.wrap}>
      {TABS.map((t) => {
        const disabled = t.key === 'legs' && isDress;
        const active = !disabled && activeZone === t.key;
        const locked = Boolean(!disabled && lockedSlots?.has(t.key));
        return (
          <Pressable
            key={t.key}
            style={[styles.tab, active && styles.tabActive, disabled && styles.tabDisabled]}
            onPress={() => {
              if (disabled) {
                onDisabledBottomPress?.();
                return;
              }
              onSelectZone(t.key);
            }}
          >
            <Text style={[styles.tabText, active && styles.tabTextActive, disabled && styles.tabTextDisabled]}>
              {disabled ? 'Inferior 🔒' : `${locked ? '🔒 ' : ''}${t.label}`}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    padding: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  tab: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  tabActive: {
    backgroundColor: colors.accentPrimary,
  },
  tabDisabled: {
    opacity: 0.42,
  },
  tabText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.surfacePure,
  },
  tabTextDisabled: {
    textDecorationLine: 'line-through',
  },
});
