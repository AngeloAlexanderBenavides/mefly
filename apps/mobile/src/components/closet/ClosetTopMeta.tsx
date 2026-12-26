import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii } from '../../theme/tokens';
import { SwipeLane } from '../../types/models';

const ZONE_LABELS: Record<SwipeLane, string> = {
  outer: 'Abrigo',
  torso: 'Top',
  legs: 'Inferior',
  shoes: 'Calzado',
  bag: 'Bolso',
};

interface Props {
  weatherIcon: string;
  mood: string;
  activeZone: SwipeLane;
  interactive: boolean;
}

export function ClosetTopMeta({ weatherIcon, mood, activeZone, interactive }: Props) {
  return (
    <View style={styles.row} pointerEvents="none">
      <View style={styles.contextBadge}>
        <Text style={styles.contextText} numberOfLines={1}>
          {weatherIcon} {mood} · Activo: {ZONE_LABELS[activeZone]}
        </Text>
      </View>
      {interactive && (
        <View style={styles.tipPill}>
          <Text style={styles.tipText}>Doble toque fija 🔒</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    zIndex: 10,
  },
  contextBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.72)',
    maxWidth: '64%',
  },
  contextText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  tipPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(250, 248, 245, 0.78)',
  },
  tipText: {
    fontFamily: fonts.uiMedium,
    fontSize: 10,
    color: colors.textSecondary,
  },
});
