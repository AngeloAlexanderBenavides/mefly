import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AVATAR_LOOKS } from '../../lib/fashionAssets';
import { ARCHETYPE_OPTIONS } from '../../lib/starterCloset';
import { colors, fonts, radii } from '../../theme/tokens';

interface StepStylePickerProps {
  selectedStyle: string;
  onSelectStyle: (style: string) => void;
  onNext: () => void;
}

export function StepStylePicker({
  selectedStyle,
  onSelectStyle,
  onNext,
}: StepStylePickerProps) {
  return (
    <View>
      <Text style={styles.overline}>SIN MEDIDAS NI FOTOS OBLIGATORIAS</Text>
      <Text style={styles.title}>¿Qué vibra se parece más a ti?</Text>
      <Text style={styles.subtitle}>
        Cargamos un Armario Semilla para que pruebes desde el primer segundo. Luego sumas tus prendas reales.
      </Text>

      <View style={styles.grid}>
        {ARCHETYPE_OPTIONS.map((opt) => {
          const active = selectedStyle === opt.name;
          return (
            <Pressable
              key={opt.name}
              style={[styles.card, active && styles.cardActive]}
              onPress={() => onSelectStyle(opt.name)}
            >
              <View style={styles.imgWrap}>
                <Image source={AVATAR_LOOKS[opt.name]} style={styles.img} resizeMode="cover" />
                {active && (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkText}>✓</Text>
                  </View>
                )}
              </View>
              <View style={styles.meta}>
                <Text style={styles.cardTitle}>{opt.name}</Text>
                <Text style={styles.cardSub} numberOfLines={1}>
                  {opt.subtitle}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.cta} onPress={onNext}>
        <Text style={styles.ctaText}>{`Continuar con ${selectedStyle} →`}</Text>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
  },
  card: {
    width: '48.2%',
    backgroundColor: colors.surfacePure,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  cardActive: {
    borderColor: colors.accentPrimary,
  },
  imgWrap: {
    height: 200,
    backgroundColor: '#F4EEE6',
    position: 'relative',
  },
  img: {
    width: '100%',
    height: '100%',
  },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 13 },
  meta: { padding: 10 },
  cardTitle: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.textPrimary },
  cardSub: { fontFamily: fonts.ui, fontSize: 11, color: colors.textSecondary, marginTop: 1 },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 22,
  },
  ctaText: { fontFamily: fonts.uiSemiBold, fontSize: 14.5, color: colors.textInverse },
});
