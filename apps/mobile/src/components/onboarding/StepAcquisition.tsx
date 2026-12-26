import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { REFERRAL_OPTIONS } from '../../lib/starterCloset';
import { colors, fonts, radii } from '../../theme/tokens';

interface StepAcquisitionProps {
  referralSource: string;
  onSelectReferral: (value: string) => void;
  onFinish: () => void;
}

export function StepAcquisition({
  referralSource,
  onSelectReferral,
  onFinish,
}: StepAcquisitionProps) {
  return (
    <View>
      <Text style={styles.overline}>ÚLTIMO TOQUE</Text>
      <Text style={styles.title}>¿Cómo conociste me Fly?</Text>
      <Text style={styles.subtitle}>
        Nos ayuda a llegar a más mujeres que quieran vestirse sin estrés cada mañana.
      </Text>

      <View style={styles.list}>
        {REFERRAL_OPTIONS.map((opt) => {
          const active = referralSource === opt;
          return (
            <Pressable
              key={opt}
              style={[styles.row, active && styles.rowActive]}
              onPress={() => onSelectReferral(opt)}
            >
              <Text style={[styles.rowText, active && styles.rowTextActive]}>{opt}</Text>
              <Ionicons
                name={active ? 'checkmark-circle' : 'checkmark-outline'}
                size={20}
                color={active ? colors.accentPrimaryHover : colors.borderStrong}
              />
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.cta} onPress={onFinish}>
        <Text style={styles.ctaText}>Ver mi clóset de hoy →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  overline: {
    fontSize: 10.5,
    fontFamily: fonts.uiBold,
    letterSpacing: 1.5,
    color: colors.accentPrimaryHover,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 28,
    color: colors.textPrimary,
    marginTop: 6,
    lineHeight: 33,
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    color: colors.textSecondary,
    marginTop: 6,
    lineHeight: 20,
  },
  list: {
    marginTop: 20,
    gap: 9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.3,
    borderColor: colors.borderSubtle,
  },
  rowActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  rowText: {
    fontFamily: fonts.uiMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  rowTextActive: {
    fontFamily: fonts.uiSemiBold,
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 26,
  },
  ctaText: { fontFamily: fonts.uiSemiBold, fontSize: 14.5, color: colors.textInverse },
});
