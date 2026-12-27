import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { fetchWeather } from '../../lib/api';
import {
  CitySearchResult,
  COUNTRIES,
  CountryLocation,
  detectUserLocation,
  findOrCreateCountry,
  searchCitiesWorldwide,
} from '../../lib/locations';
import { colors, fonts, radii } from '../../theme/tokens';
import type { CityPreset, WeatherData } from '../../types/models';

interface StepLocationPickerProps {
  selectedCountry: CountryLocation;
  selectedCity: CityPreset;
  onSelectCountry: (country: CountryLocation) => void;
  onSelectCity: (city: CityPreset) => void;
  onSelectLocation?: (country: CountryLocation, city: CityPreset) => void;
  onWeatherLoaded?: (tempC: number, condition: string) => void;
  onNext: () => void;
}

function resolveWeatherIcon(
  code?: number | null,
  rain?: boolean
): keyof typeof Ionicons.glyphMap {
  if (rain || (code != null && code >= 51)) return 'rainy-outline';
  if (code === 0) return 'sunny-outline';
  if (code != null && code <= 2) return 'partly-sunny-outline';
  return 'cloudy-outline';
}

function buildFocusTags(weather: WeatherData): string[] {
  if (weather.flags.rain_risk) {
    return ['Impermeable', 'Tejidos secos', 'Cerrado'];
  }
  if (weather.current.temp_c <= 16) {
    return ['Capas ligeras', 'Abrigo', 'Cerrado'];
  }
  if (weather.current.temp_c >= 25) {
    return ['Telas frescas', 'Corte suelto', 'Tonos claros'];
  }
  return ['Capas suaves', 'Versátil', 'Cómodo'];
}

export function StepLocationPicker({
  selectedCountry,
  selectedCity,
  onSelectCountry,
  onSelectCity,
  onSelectLocation,
  onWeatherLoaded,
  onNext,
}: StepLocationPickerProps) {
  const insets = useSafeAreaInsets();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState<CitySearchResult[]>([]);
  const [searchingCities, setSearchingCities] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [detectNote, setDetectNote] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.cities.some((ct) => ct.name.toLowerCase().includes(q))
    );
  }, [countryQuery]);

  // Include current city pill even if it came from GPS or worldwide search
  const displayedCities = useMemo(() => {
    const exists = selectedCountry.cities.some(
      (c) => c.name.toLowerCase() === selectedCity.name.toLowerCase()
    );
    return exists ? selectedCountry.cities : [selectedCity, ...selectedCountry.cities];
  }, [selectedCountry, selectedCity]);

  // Live Open-Meteo weather preview for the selected city
  useEffect(() => {
    let active = true;
    setLoadingWeather(true);
    fetchWeather(selectedCity)
      .then((data) => {
        if (!active) return;
        setWeather(data);
        onWeatherLoaded?.(data.current.temp_c, data.current.condition);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingWeather(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCity.name, selectedCity.lat, selectedCity.lon]);

  // Debounced worldwide city search
  useEffect(() => {
    const trimmed = cityQuery.trim();
    if (trimmed.length < 2) {
      setCityResults([]);
      setSearchingCities(false);
      return;
    }
    let active = true;
    setSearchingCities(true);
    const timer = setTimeout(() => {
      searchCitiesWorldwide(trimmed, selectedCountry.code)
        .then((res) => {
          if (active) setCityResults(res);
        })
        .finally(() => {
          if (active) setSearchingCities(false);
        });
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [cityQuery, selectedCountry.code]);

  const handleDetect = async () => {
    setDetecting(true);
    setDetectNote(null);
    try {
      const detected = await detectUserLocation();
      if (!detected) {
        setDetectNote('No pudimos ubicarte — busca tu ciudad abajo.');
        return;
      }
      const nextCountry = findOrCreateCountry(
        detected.countryCode,
        detected.countryName,
        detected.city
      );
      if (onSelectLocation) {
        onSelectLocation(nextCountry, detected.city);
      } else {
        onSelectCountry(nextCountry);
        onSelectCity(detected.city);
      }
      setCityQuery('');
      setCityResults([]);
      setDetectNote(
        detected.source === 'gps'
          ? `Ubicación exacta detectada: ${detected.city.name}`
          : `Ubicación aproximada: ${detected.city.name}`
      );
    } finally {
      setDetecting(false);
    }
  };

  const handlePickSearchCity = (item: CitySearchResult) => {
    const cityObj: CityPreset = { name: item.name, lat: item.lat, lon: item.lon };
    const nextCountry = findOrCreateCountry(item.countryCode, item.countryName, cityObj);
    if (onSelectLocation) {
      onSelectLocation(nextCountry, cityObj);
    } else {
      onSelectCountry(nextCountry);
      onSelectCity(cityObj);
    }
    setCityQuery('');
    setCityResults([]);
    setDetectNote(null);
  };

  const webBlur =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        } as unknown as ViewStyle)
      : undefined;

  const focusTags = weather
    ? buildFocusTags(weather)
    : ['Capas suaves', 'Versátil', 'Cómodo'];

  return (
    <View style={styles.root}>
      <View>
        <Text style={styles.overline}>CAPÍTULO II · TU MAÑANA</Text>
        <Text style={styles.title}>
          {'¿Dónde '}
          <Text style={styles.titleItalic}>despiertas</Text>
          {' cada mañana?'}
        </Text>
        <Text style={styles.subtitle}>
          Leemos el clima real de tu ciudad exacta para sugerirte las capas justas cada día.
        </Text>

        {/* Inline Country Selector + Real GPS/IP Detect Button */}
        <View style={styles.locationInline}>
          <Pressable
            style={styles.countryInlineBtn}
            onPress={() => {
              setCountryQuery('');
              setPickerOpen(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={`País seleccionado: ${selectedCountry.name}. Toca para cambiar.`}
          >
            <Text style={styles.flag}>{selectedCountry.flag}</Text>
            <Text style={styles.countryInlineText} numberOfLines={1}>
              {selectedCountry.name}
            </Text>
            <Ionicons name="chevron-down" size={15} color={colors.textSecondary} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.detectBtn, pressed && styles.pressed]}
            onPress={() => void handleDetect()}
            disabled={detecting}
            accessibilityRole="button"
          >
            {detecting ? (
              <ActivityIndicator size="small" color={colors.accentPrimaryHover} />
            ) : (
              <Ionicons name="location-outline" size={14} color={colors.accentPrimaryHover} />
            )}
            <Text style={styles.detectText}>{detecting ? 'Buscando' : 'Detectar'}</Text>
          </Pressable>
        </View>

        {detectNote ? <Text style={styles.detectNote}>{detectNote}</Text> : null}

        {/* Worldwide City Search Input */}
        <View style={styles.citySearchWrap}>
          <Ionicons name="search-outline" size={15} color={colors.textSecondary} />
          <TextInput
            value={cityQuery}
            onChangeText={setCityQuery}
            placeholder="Buscar cualquier ciudad (ej. Ambato, Loja)…"
            placeholderTextColor="#9A938C"
            style={styles.citySearchInput}
            autoCorrect={false}
          />
          {searchingCities ? (
            <ActivityIndicator size="small" color={colors.accentPrimary} />
          ) : cityQuery.length > 0 ? (
            <Pressable onPress={() => setCityQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        {cityResults.length > 0 && (
          <View style={styles.searchDropdown}>
            {cityResults.map((item, idx) => (
              <Pressable
                key={`${item.name}-${item.countryCode}-${idx}`}
                style={({ pressed }) => [
                  styles.searchResultRow,
                  idx > 0 && styles.searchResultBorder,
                  pressed && { backgroundColor: colors.accentSoft },
                ]}
                onPress={() => handlePickSearchCity(item)}
              >
                <Ionicons name="pin-outline" size={14} color={colors.accentPrimaryHover} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultCity}>{item.name}</Text>
                  <Text style={styles.resultMeta} numberOfLines={1}>
                    {[item.admin1, item.countryName].filter(Boolean).join(', ')}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Quick City Pills */}
        <View style={styles.cityList}>
          {displayedCities.slice(0, 5).map((city) => {
            const active =
              selectedCity.name.toLowerCase() === city.name.toLowerCase();
            return (
              <Pressable
                key={city.name}
                style={({ pressed }) => [
                  styles.cityPill,
                  active && styles.cityPillActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  onSelectCity(city);
                  setDetectNote(null);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.cityText, active && styles.cityTextActive]}>
                  {city.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Monochromatic Live Atmospheric Weather Card */}
        <View style={styles.atmoCard}>
          <View style={styles.atmoTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.atmoCity} numberOfLines={1}>
                {selectedCity.name}
              </Text>
              <Text style={styles.atmoMeta}>
                {loadingWeather
                  ? 'Consultando clima actual…'
                  : weather
                    ? `${weather.current.condition} · sensación ${weather.current.feels_like_c}°C`
                    : 'Clima en tiempo real'}
              </Text>
            </View>
            <View style={styles.atmoTempWrap}>
              <Ionicons
                name={resolveWeatherIcon(weather?.current.weather_code, weather?.flags.rain_risk)}
                size={22}
                color={colors.accentPrimaryHover}
              />
              <Text style={styles.atmoTemp}>
                {weather ? `${weather.current.temp_c}°C` : '--°C'}
              </Text>
            </View>
          </View>

          <View style={styles.atmoStoryWrap}>
            <Text style={styles.atmoStory}>
              {weather
                ? `${weather.whisper}.`
                : 'Cargando el pronóstico de tu ciudad.'}
            </Text>
            <Text style={styles.atmoStoryEm}>
              me Fly ajustará tus capas automáticamente.
            </Text>
          </View>

          <View style={styles.atmoTags}>
            {focusTags.map((tag) => (
              <View key={tag} style={styles.atmoTag}>
                <Text style={styles.atmoTagText} numberOfLines={1}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        onPress={onNext}
      >
        <Text style={styles.ctaText}>Continuar →</Text>
      </Pressable>

      {/* Searchable 26-Country Picker Modal */}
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

            <View style={styles.modalSearchBox}>
              <Ionicons name="search-outline" size={16} color={colors.textSecondary} />
              <TextInput
                value={countryQuery}
                onChangeText={setCountryQuery}
                placeholder="Buscar país..."
                placeholderTextColor="#9A938C"
                style={styles.modalSearchInput}
                autoCorrect={false}
                autoCapitalize="words"
              />
              {countryQuery.length > 0 && (
                <Pressable onPress={() => setCountryQuery('')} hitSlop={8}>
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
                      setCityQuery('');
                      setCityResults([]);
                      setDetectNote(null);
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
  },
  titleItalic: {
    fontFamily: fonts.editorialItalic,
    color: colors.accentPrimaryHover,
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textSecondary,
    marginTop: 7,
    marginBottom: 16,
  },
  locationInline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: colors.bgSurface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 10,
  },
  countryInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  flag: {
    fontSize: 18,
  },
  countryInlineText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  detectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  detectText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },
  detectNote: {
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    color: colors.accentPrimaryHover,
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  citySearchWrap: {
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
  citySearchInput: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 13.5,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  searchDropdown: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchResultBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 204, 188, 0.45)',
  },
  resultCity: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  resultMeta: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  cityList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  cityPill: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
  },
  cityPillActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  cityText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textSecondary,
  },
  cityTextActive: {
    color: colors.surfacePure,
  },
  atmoCard: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 20,
    gap: 13,
    shadowColor: '#18181A',
    shadowOpacity: 0.04,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  atmoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingBottom: 13,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 204, 188, 0.5)',
  },
  atmoCity: {
    fontFamily: fonts.editorial,
    fontSize: 25,
    color: colors.textPrimary,
  },
  atmoMeta: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  atmoTempWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.bgSurface,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 6,
    flexShrink: 0,
  },
  atmoTemp: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: colors.textPrimary,
  },
  atmoStoryWrap: {
    gap: 4,
  },
  atmoStory: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  atmoStoryEm: {
    fontFamily: fonts.editorialItalic,
    fontSize: 14.5,
    lineHeight: 20,
    color: colors.accentPrimaryHover,
  },
  atmoTags: {
    flexDirection: 'row',
    gap: 6,
  },
  atmoTag: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
  },
  atmoTagText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 18,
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
  modalSearchBox: {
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
  modalSearchInput: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  countryList: {
    maxHeight: 360,
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
