import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AVATAR_LOOKS } from '../../lib/fashionAssets';
import { CITY_PRESETS, COUNTRY_OPTIONS } from '../../lib/starterCloset';
import { colors, fonts, radii } from '../../theme/tokens';
import type { CityPreset } from '../../types/models';

interface StepLocationPickerProps {
  selectedStyle: string;
  selectedCountry: string;
  selectedCity: CityPreset;
  onSelectCountry: (countryName: string, defaultCityName: string) => void;
  onSelectCity: (city: CityPreset) => void;
  onNext: () => void;
}

export function StepLocationPicker({
  selectedStyle,
  selectedCountry,
  selectedCity,
  onSelectCountry,
  onSelectCity,
  onNext,
}: StepLocationPickerProps) {
  return (
    <View>
      <Text style={styles.overline}>CLIMA Y TEMPORADA REAL</Text>
      <Text style={styles.title}>¿Dónde vives?</Text>
      <Text style={styles.subtitle}>
        Ajustamos tu clóset diario al clima real de tu ciudad para acertar con las capas.
      </Text>

      <View style={styles.previewCard}>
        <Image source={AVATAR_LOOKS[selectedStyle]} style={styles.previewImg} resizeMode="contain" />
        <View style={{ flex: 1 }}>
          <Text style={styles.previewOverline}>TU ESTILO INICIAL</Text>
          <Text style={styles.previewTitle}>{selectedStyle}</Text>
          <Text style={styles.previewSub}>
            {`${selectedCity.name}, ${selectedCountry} · 10 prendas listas`}
          </Text>
        </View>
      </View>

      <Text style={styles.groupLabel}>PAÍS</Text>
      <View style={styles.chipsWrap}>
        {COUNTRY_OPTIONS.map((c) => {
          const active = selectedCountry === c.name;
          return (
            <Pressable
              key={c.code}
              style={[styles.pill, active && styles.pillSoftActive]}
              onPress={() => onSelectCountry(c.name, c.defaultCity)}
            >
              <Text style={[styles.pillText, active && styles.pillSoftTextActive]}>
                {`${c.flag} ${c.name}`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.groupLabel}>CIUDAD</Text>
      <View style={styles.chipsWrap}>
        {CITY_PRESETS.map((city) => {
          const active = selectedCity.name === city.name;
          return (
            <Pressable
              key={city.name}
              style={[styles.pill, active && styles.pillDarkActive]}
              onPress={() => onSelectCity(city)}
            >
              <Text style={[styles.pillText, active && styles.pillDarkTextActive]}>
                {city.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.cta} onPress={onNext}>
        <Text style={styles.ctaText}>Siguiente →</Text>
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
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#F4EEE6',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 11,
    marginTop: 18,
  },
  previewImg: { width: 62, height: 84, borderRadius: 12 },
  previewOverline: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    color: colors.accentPrimaryHover,
  },
  previewTitle: {
    fontFamily: fonts.editorial,
    fontSize: 21,
    color: colors.textPrimary,
    marginTop: 1,
  },
  previewSub: {
    fontFamily: fonts.uiMedium,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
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
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.2,
    borderColor: colors.borderSubtle,
  },
  pillSoftActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  pillDarkActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  pillText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  pillSoftTextActive: {
    color: colors.textPrimary,
  },
  pillDarkTextActive: {
    color: colors.textInverse,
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
