import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AVATAR_LOOKS } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';

const SOURCE_CHIPS = [
  'Instagram / TikTok',
  'Una amiga',
  'Google',
  'IA',
  'Otro',
] as const;

const STORY_MOMENTS = [
  {
    num: '01',
    title: 'Clima real cada mañana',
    desc: 'Looks pensados para la temperatura de tu ciudad.',
  },
  {
    num: '02',
    title: 'Tu ropa en 1 sola foto',
    desc: 'Recortamos tus prendas sin guardar tu foto original.',
  },
  {
    num: '03',
    title: 'Tu diario de looks',
    desc: 'Guarda lo que usas y crea tarjetas para compartir.',
  },
] as const;

interface StepAcquisitionProps {
  selectedStyle: string;
  cityName: string;
  tempC?: number | null;
  routineLabel: string;
  referralSource: string;
  onSelectReferral: (value: string) => void;
  onFinish: () => void;
}

export function StepAcquisition({
  selectedStyle,
  cityName,
  tempC,
  routineLabel,
  referralSource,
  onSelectReferral,
  onFinish,
}: StepAcquisitionProps) {
  return (
    <View style={styles.root}>
      <View>
        <Text style={styles.overline}>TU ESPACIO ESTÁ LISTO</Text>
        <Text style={styles.title}>
          {'Así se siente vestirte '}
          <Text style={styles.titleItalic}>para ti</Text>
        </Text>

        {/* Compact Personalized Reveal Card (uses real studio WebP photo) */}
        <View style={styles.revealCard}>
          <View style={styles.thumbFrame}>
            <Image
              source={AVATAR_LOOKS[selectedStyle] ?? AVATAR_LOOKS['Casual Chic']}
              style={styles.thumbImg}
              resizeMode="contain"
            />
          </View>
          <View style={styles.revealCopy}>
            <Text style={styles.revealTitle}>{selectedStyle}</Text>
            <Text style={styles.revealSub}>
              {`Listo para ${cityName} y tu ritmo diario.`}
            </Text>
            <View style={styles.revealTags}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  {tempC != null ? `${cityName} · ${tempC}°C` : cityName}
                </Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{routineLabel}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 3 Short, Crisp Story Moments */}
        <View style={styles.moments}>
          {STORY_MOMENTS.map((m) => (
            <View key={m.num} style={styles.momentRow}>
              <Text style={styles.momentNum}>{m.num}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.momentTitle}>{m.title}</Text>
                <Text style={styles.momentDesc}>{m.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Discrete Optional Attribution Chips */}
        <View style={styles.attribution}>
          <Text style={styles.attrLabel}>¿Cómo nos encontraste? (opcional)</Text>
          <View style={styles.chipsWrap}>
            {SOURCE_CHIPS.map((opt) => {
              const active = referralSource === opt;
              return (
                <Pressable
                  key={opt}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => onSelectReferral(active ? '' : opt)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        onPress={onFinish}
      >
        <Text style={styles.ctaText}>Entrar a mi clóset →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 540,
  },
  overline: {
    fontSize: 10.5,
    fontFamily: fonts.uiBold,
    letterSpacing: 1.6,
    color: colors.accentPrimaryHover,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 28,
    lineHeight: 33,
    color: colors.textPrimary,
    marginTop: 6,
    marginBottom: 18,
  },
  titleItalic: {
    fontFamily: fonts.editorialItalic,
    color: colors.accentPrimaryHover,
  },
  revealCard: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
    shadowColor: '#18181A',
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  thumbFrame: {
    width: 76,
    height: 106,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F3EEE7',
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.65)',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  revealCopy: {
    flex: 1,
  },
  revealTitle: {
    fontFamily: fonts.editorial,
    fontSize: 21,
    color: colors.textPrimary,
    marginBottom: 3,
  },
  revealSub: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    lineHeight: 17,
    color: colors.textSecondary,
    marginBottom: 9,
  },
  revealTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
  },
  tagText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textPrimary,
  },
  moments: {
    gap: 9,
    marginBottom: 18,
  },
  momentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.bgSurface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  momentNum: {
    fontFamily: fonts.editorialItalic,
    fontSize: 16,
    color: colors.accentPrimaryHover,
    lineHeight: 20,
  },
  momentTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  momentDesc: {
    fontFamily: fonts.ui,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
    marginTop: 1,
  },
  attribution: {
    paddingTop: 2,
  },
  attrLabel: {
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: 'transparent',
  },
  chipActive: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.accentPrimary,
  },
  chipText: {
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  chipTextActive: {
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 22,
  },
  ctaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14.5,
    color: colors.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
