import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';

interface OnboardingProgressBarProps {
  stepIndex: number; // 1-based display step (2..5)
  totalSteps: number; // 5
  onBack: () => void;
  onSkip: () => void;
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
        style={styles.backBtn}
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <Text style={styles.backText}>‹</Text>
      </Pressable>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>

      <Text style={styles.stepLabel}>{`${stepIndex}/${totalSteps}`}</Text>

      <Pressable
        style={styles.skipBtn}
        onPress={onSkip}
        hitSlop={8}
        accessibilityRole="button"
      >
        <Text style={styles.skipText}>Saltar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 21,
    color: colors.textPrimary,
    marginTop: -2,
  },
  track: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.bgSurface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: colors.accentPrimary,
  },
  stepLabel: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  skipBtn: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  skipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
});
