import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../../theme/tokens';

interface OnboardingProgressBarProps {
  stepIndex: number; // 1-based display step (2..5)
  totalSteps: number; // 5
  onBack: () => void;
  onSkip?: () => void;
}

export function OnboardingProgressBar({
  stepIndex,
  totalSteps,
  onBack,
  onSkip,
}: OnboardingProgressBarProps) {
  const pct = Math.min(100, Math.round((stepIndex / totalSteps) * 100));

  return (
    <View style={styles.row}>
      <Pressable
        style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
      </Pressable>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>

      <View style={styles.meta}>
        <Text style={styles.stepLabel}>{`${stepIndex}/${totalSteps}`}</Text>
        {onSkip ? (
          <Pressable
            style={styles.skipBtn}
            onPress={onSkip}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={styles.skipText}>Saltar</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: colors.accentSoft,
    transform: [{ scale: 0.96 }],
  },
  track: {
    flex: 1,
    height: 3,
    borderRadius: 99,
    backgroundColor: colors.bgSurface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: colors.accentPrimary,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepLabel: {
    fontFamily: fonts.uiMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  skipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
});
