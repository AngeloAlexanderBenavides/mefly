import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  CONTEXT_TAG_OPTIONS,
  DRESS_CODE_OPTIONS,
  OCCUPATION_OPTIONS,
} from '../../lib/starterCloset';
import { colors, fonts, radii } from '../../theme/tokens';

interface StepRoutineContextProps {
  occupation: string;
  dressCode: string;
  contextTags: string[];
  onSelectOccupation: (value: string) => void;
  onSelectDressCode: (value: string) => void;
  onToggleContextTag: (tag: string) => void;
  onNext: () => void;
}

export function StepRoutineContext({
  occupation,
  dressCode,
  contextTags,
  onSelectOccupation,
  onSelectDressCode,
  onToggleContextTag,
  onNext,
}: StepRoutineContextProps) {
  return (
    <View>
      <Text style={styles.overline}>RECOMENDACIONES INTELIGENTES</Text>
      <Text style={styles.title}>Cuéntanos tu rutina</Text>
      <Text style={styles.subtitle}>
        Así priorizamos calzado cómodo, abrigo extra o tops pulidos según tu día real.
      </Text>

      <Text style={styles.groupLabel}>¿QUÉ TE DESCRIBE MEJOR?</Text>
      <View style={styles.chipsWrap}>
        {OCCUPATION_OPTIONS.map((item) => {
          const active = occupation === item;
          return (
            <Pressable
              key={item}
              style={[styles.chip, active && styles.chipDarkActive]}
              onPress={() => onSelectOccupation(item)}
            >
              <Text style={[styles.chipText, active && styles.chipDarkTextActive]}>
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.groupLabel}>CÓDIGO DE VESTIMENTA HABITUAL</Text>
      <View style={styles.dressGrid}>
        {DRESS_CODE_OPTIONS.map((opt) => {
          const active = dressCode === opt.key;
          return (
            <Pressable
              key={opt.key}
              style={[styles.dressCard, active && styles.dressCardActive]}
              onPress={() => onSelectDressCode(opt.key)}
            >
              <Text style={styles.dressTitle}>{opt.key}</Text>
              <Text style={styles.dressSub} numberOfLines={1}>
                {opt.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.groupLabel}>¿QUÉ DEBEMOS CONSIDERAR? (VARIAS)</Text>
      <View style={styles.chipsWrap}>
        {CONTEXT_TAG_OPTIONS.map((tag) => {
          const active = contextTags.includes(tag);
          return (
            <Pressable
              key={tag}
              style={[styles.chip, active && styles.chipSoftActive]}
              onPress={() => onToggleContextTag(tag)}
            >
              <Text style={[styles.chipText, active && styles.chipSoftTextActive]}>
                {active ? `✓ ${tag}` : tag}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.cta} onPress={onNext}>
        <Text style={styles.ctaText}>Casi listo →</Text>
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
  groupLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.3,
    color: colors.textSecondary,
    marginTop: 18,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.2,
    borderColor: colors.borderSubtle,
  },
  chipDarkActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  chipSoftActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  chipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  chipDarkTextActive: {
    color: colors.textInverse,
  },
  chipSoftTextActive: {
    color: colors.textPrimary,
  },
  dressGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dressCard: {
    width: '48.2%',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
  },
  dressCardActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  dressTitle: {
    fontFamily: fonts.uiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  dressSub: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  ctaText: { fontFamily: fonts.uiSemiBold, fontSize: 14.5, color: colors.textInverse },
});
