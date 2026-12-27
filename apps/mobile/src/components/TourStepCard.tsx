import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../theme/tokens';

export interface TourStepMeta {
  tag: string;
  title: string;
  cta: string;
  padding: number;
  circular?: boolean;
  radius: number;
}

export const TOUR_STEPS: ReadonlyArray<TourStepMeta> = [
  {
    tag: 'PASO 1 DE 3',
    title: 'Sube tu ropa',
    cta: 'Siguiente →',
    padding: 9,
    circular: true,
    radius: 36,
  },
  {
    tag: 'PASO 2 DE 3',
    title: 'Combina deslizando',
    cta: 'Siguiente →',
    padding: 4,
    circular: false,
    radius: 24,
  },
  {
    tag: 'PASO 3 DE 3',
    title: 'Guarda o comparte',
    cta: 'Listo',
    padding: 6,
    circular: false,
    radius: 28,
  },
];

function StepDescription({ step }: { step: number }) {
  if (step === 0) {
    return (
      <Text style={styles.desc}>
        {'Toca '}
        <Text style={styles.descBold}>+</Text>
        {' abajo para tomar una foto. Al volver seguiremos con el paso 2.'}
      </Text>
    );
  }
  if (step === 1) {
    return (
      <Text style={styles.desc}>
        Desliza sobre tu ropa o toca las flechas para probar combinaciones.
      </Text>
    );
  }
  return (
    <Text style={styles.desc}>
      {'Prueba '}
      <Text style={styles.descBold}>Otra idea</Text>
      {', guarda con '}
      <Text style={styles.descBold}>Usar hoy</Text>
      {' o crea tu tarjeta con '}
      <Text style={styles.descBold}>Share</Text>
      {'.'}
    </Text>
  );
}

interface TourStepCardProps {
  step: number;
  cardVerticalStyle: { top?: number; bottom?: number };
  caretDirection: 'up' | 'down';
  caretLeft: number;
  stepFeedback?: string | null;
  onNext: () => void;
  onSkip: () => void;
}

export function TourStepCard({
  step,
  cardVerticalStyle,
  caretDirection,
  caretLeft,
  stepFeedback,
  onNext,
  onSkip,
}: TourStepCardProps) {
  const meta = TOUR_STEPS[step];

  return (
    <View style={[styles.tourCard, cardVerticalStyle]}>
      {caretDirection === 'up' && (
        <View style={[styles.caret, styles.caretUp, { left: caretLeft }]} />
      )}

      <View style={styles.cardHead}>
        <Text style={styles.tag}>{meta.tag}</Text>
        <Pressable onPress={onSkip} hitSlop={8} accessibilityRole="button">
          <Text style={styles.skip}>Omitir</Text>
        </Pressable>
      </View>

      <Text style={styles.title}>{meta.title}</Text>
      <StepDescription step={step} />

      {stepFeedback ? (
        <View style={styles.feedbackPill}>
          <Ionicons name="checkmark-circle" size={14} color={colors.accentPrimaryHover} />
          <Text style={styles.feedbackText} numberOfLines={2}>
            {stepFeedback}
          </Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.dots}>
          {TOUR_STEPS.map((item, idx) => (
            <View
              key={item.tag}
              style={[styles.dot, idx === step && styles.dotActive]}
            />
          ))}
        </View>
        <Pressable
          style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.88 }]}
          onPress={onNext}
          accessibilityRole="button"
        >
          <Text style={styles.nextBtnText}>{meta.cta}</Text>
        </Pressable>
      </View>

      {caretDirection === 'down' && (
        <View style={[styles.caret, styles.caretDown, { left: caretLeft }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tourCard: {
    position: 'absolute',
    left: 18,
    right: 18,
    zIndex: 10,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 15,
    shadowColor: '#18181A',
    shadowOpacity: 0.22,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 12 },
    elevation: 16,
  },
  caret: {
    position: 'absolute',
    width: 12,
    height: 12,
    backgroundColor: colors.bgCanvas,
    borderColor: colors.borderSubtle,
    transform: [{ rotate: '45deg' }],
  },
  caretUp: { top: -6.5, borderTopWidth: 1, borderLeftWidth: 1 },
  caretDown: { bottom: -6.5, borderBottomWidth: 1, borderRightWidth: 1 },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  tag: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.4,
    color: colors.accentPrimaryHover,
  },
  skip: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  title: { fontFamily: fonts.editorial, fontSize: 20, color: colors.textPrimary, marginBottom: 4 },
  desc: { fontFamily: fonts.ui, fontSize: 13, lineHeight: 19, color: colors.textSecondary, marginBottom: 12 },
  descBold: { fontFamily: fonts.uiBold, color: colors.textPrimary },
  feedbackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(201, 138, 126, 0.5)',
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  feedbackText: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.textPrimary, flexShrink: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.borderSubtle },
  dotActive: { width: 18, backgroundColor: colors.accentPrimary },
  nextBtn: { backgroundColor: colors.textPrimary, borderRadius: radii.pill, paddingHorizontal: 18, paddingVertical: 9 },
  nextBtnText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.surfacePure },
});
