import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COUNTRIES, CountryLocation } from '../../lib/locations';
import { colors, fonts, radii } from '../../theme/tokens';
import type { CityPreset } from '../../types/models';

interface StepLocationPickerProps {
  selectedCountry: CountryLocation;
  selectedCity: CityPreset;
  onSelectCountry: (country: CountryLocation) => void;
  onSelectCity: (city: CityPreset) => void;
  onNext: () => void;
}

export function StepLocationPicker({
  selectedCountry,
  selectedCity,
  onSelectCountry,
  onSelectCity,
  onNext,
}: StepLocationPickerProps) {
  const insets = useSafeAreaInsets();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.cities.some((ct) => ct.name.toLowerCase().includes(q))
    );
  }, [query]);

  const webBlur =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View style={styles.root}>
      <View>
        <Text style={styles.overline}>UBICACIÓN</Text>
        <Text style={styles.title}>¿Dónde vives?</Text>
        <Text style={styles.subtitle}>
          Usamos tu ciudad para el clima real de cada mañana.
        </Text>

        <Text style={styles.label}>País</Text>
        <Pressable
          style={({ pressed }) => [styles.dropdown, pressed && styles.pressed]}
          onPress={() => {
            setQuery('');
            setPickerOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={`País seleccionado: ${selectedCountry.name}. Toca para cambiar.`}
        >
          <View style={styles.dropdownLeft}>
            <Text style={styles.flag}>{selectedCountry.flag}</Text>
            <Text style={styles.dropdownValue}>{selectedCountry.name}</Text>
          </View>
          <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
        </Pressable>

        <Text style={[styles.label, { marginTop: 22 }]}>Ciudad</Text>
        <View style={styles.cityList}>
          {selectedCountry.cities.map((city) => {
            const active = selectedCity.name === city.name;
            return (
              <Pressable
                key={city.name}
                style={({ pressed }) => [
                  styles.cityPill,
                  active && styles.cityPillActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => onSelectCity(city)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.cityText, active && styles.cityTextActive]}>
                  {city.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable style={({ pressed }) => [styles.cta, pressed && styles.pressed]} onPress={onNext}>
        <Text style={styles.ctaText}>Siguiente →</Text>
      </Pressable>

      <Modal
        visible={pickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          <Pressable
            style={[styles.backdrop, webBlur]}
            onPress={() => setPickerOpen(false)}
          />
          <View style={[styles.sheet, { paddingBottom: Math.max(20, insets.bottom + 12) }]}>
            <View style={styles.handle} />
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Elige tu país</Text>
              <Pressable
                style={styles.closeBtn}
                onPress={() => setPickerOpen(false)}
                accessibilityLabel="Cerrar"
              >
                <Ionicons name="close" size={16} color={colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={16} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Buscar país..."
                placeholderTextColor="#9A938C"
                style={styles.searchInput}
                autoCorrect={false}
                autoCapitalize="words"
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={colors.textSecondary} />
                </Pressable>
              )}
            </View>

            <ScrollView style={styles.countryList} keyboardShouldPersistTaps="handled">
              {filteredCountries.map((country) => {
                const active = country.code === selectedCountry.code;
                return (
                  <Pressable
                    key={country.code}
                    style={[styles.countryRow, active && styles.countryRowActive]}
                    onPress={() => {
                      onSelectCountry(country);
                      setPickerOpen(false);
                    }}
                  >
                    <View style={styles.dropdownLeft}>
                      <Text style={styles.flag}>{country.flag}</Text>
                      <Text style={[styles.countryName, active && styles.countryNameActive]}>
                        {country.name}
                      </Text>
                    </View>
                    {active && (
                      <Ionicons
                        name="checkmark-circle"
                        size={19}
                        color={colors.accentPrimaryHover}
                      />
                    )}
                  </Pressable>
                );
              })}

              {filteredCountries.length === 0 && (
                <Text style={styles.emptySearch}>No encontramos ese país.</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 480,
  },
  overline: {
    fontSize: 10.5,
    fontFamily: fonts.uiBold,
    letterSpacing: 1.5,
    color: colors.accentPrimaryHover,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 30,
    color: colors.textPrimary,
    marginTop: 6,
    lineHeight: 35,
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    lineHeight: 20,
    marginBottom: 28,
  },
  label: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfacePure,
    borderWidth: 1.3,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flag: {
    fontSize: 20,
  },
  dropdownValue: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  cityList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  cityPill: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.3,
    borderColor: colors.borderSubtle,
  },
  cityPillActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  cityText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  cityTextActive: {
    color: colors.surfacePure,
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  ctaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14.5,
    color: colors.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.35)',
  },
  sheet: {
    maxHeight: '76%',
    backgroundColor: colors.bgCanvas,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: 12,
    paddingHorizontal: 18,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderSubtle,
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: fonts.editorial,
    fontSize: 22,
    color: colors.textPrimary,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    height: 42,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  countryList: {
    maxHeight: 360,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  countryRowActive: {
    backgroundColor: colors.accentSoft,
  },
  countryName: {
    fontFamily: fonts.uiMedium,
    fontSize: 14.5,
    color: colors.textPrimary,
  },
  countryNameActive: {
    fontFamily: fonts.uiSemiBold,
  },
  emptySearch: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 28,
  },
});
