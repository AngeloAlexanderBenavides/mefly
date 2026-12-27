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
import {
  CitySearchResult,
  COUNTRIES,
  CountryLocation,
  detectUserLocation,
  findCountryByCity,
  findCountryByName,
  findOrCreateCountry,
  searchCitiesWorldwide,
} from '../../lib/locations';
import { colors, fonts, radii } from '../../theme/tokens';
import type { CityPreset } from '../../types/models';

interface EditCitySheetProps {
  visible: boolean;
  initialCountryName?: string;
  initialCity: CityPreset;
  onClose: () => void;
  onSave: (country: string, city: CityPreset) => Promise<void>;
}

export function EditCitySheet({
  visible,
  initialCountryName,
  initialCity,
  onClose,
  onSave,
}: EditCitySheetProps) {
  const insets = useSafeAreaInsets();
  const [country, setCountry] = useState<CountryLocation>(() =>
    initialCountryName
      ? findCountryByName(initialCountryName)
      : findCountryByCity(initialCity.name)
  );
  const [city, setCity] = useState<CityPreset>(initialCity);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setCountry(
      initialCountryName
        ? findCountryByName(initialCountryName)
        : findCountryByCity(initialCity.name)
    );
    setCity(initialCity);
    setQuery('');
    setResults([]);
    setNote(null);
  }, [visible, initialCountryName, initialCity]);

  useEffect(() => {
    if (!visible) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    let active = true;
    setSearching(true);
    const timer = setTimeout(() => {
      searchCitiesWorldwide(trimmed, country.code)
        .then((res) => {
          if (active) setResults(res);
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 320);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [visible, query, country.code]);

  const displayedCities = useMemo(() => {
    const exists = country.cities.some(
      (c) => c.name.toLowerCase() === city.name.toLowerCase()
    );
    return exists ? country.cities : [city, ...country.cities];
  }, [country, city]);

  const handleDetect = async () => {
    setDetecting(true);
    setNote(null);
    try {
      const detected = await detectUserLocation();
      if (!detected) {
        setNote('No pudimos ubicarte — busca tu ciudad abajo.');
        return;
      }
      const nextCountry = findOrCreateCountry(
        detected.countryCode,
        detected.countryName,
        detected.city
      );
      setCountry(nextCountry);
      setCity(detected.city);
      setQuery('');
      setResults([]);
      setNote(`Detectada: ${detected.city.name}, ${nextCountry.name}`);
    } finally {
      setDetecting(false);
    }
  };

  const handlePickResult = (item: CitySearchResult) => {
    const pickedCity: CityPreset = { name: item.name, lat: item.lat, lon: item.lon };
    const nextCountry = findOrCreateCountry(
      item.countryCode,
      item.countryName,
      pickedCity
    );
    setCountry(nextCountry);
    setCity(pickedCity);
    setQuery('');
    setResults([]);
    setNote(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(country.name, city);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={[styles.backdrop, webBlurStyle]}
          onPress={onClose}
          accessibilityLabel="Cerrar"
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(22, insets.bottom + 14) },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.head}>
            <Text style={styles.title}>Ciudad y clima</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={16} color={colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Current selection + GPS detect */}
            <View style={styles.summaryRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryLabel}>UBICACIÓN ACTUAL</Text>
                <Text style={styles.summaryCity} numberOfLines={1}>
                  {`${country.flag} ${city.name}, ${country.name}`}
                </Text>
              </View>
              <Pressable
                style={styles.detectBtn}
                onPress={() => void handleDetect()}
                disabled={detecting}
              >
                {detecting ? (
                  <ActivityIndicator size="small" color={colors.accentPrimaryHover} />
                ) : (
                  <Ionicons name="location-outline" size={14} color={colors.accentPrimaryHover} />
                )}
                <Text style={styles.detectText}>
                  {detecting ? 'Buscando' : 'Detectar'}
                </Text>
              </Pressable>
            </View>

            {note ? <Text style={styles.note}>{note}</Text> : null}

            {/* Worldwide city search */}
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={15} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Buscar cualquier ciudad del mundo…"
                placeholderTextColor="#9A938C"
                style={styles.searchInput}
                autoCorrect={false}
              />
              {searching ? (
                <ActivityIndicator size="small" color={colors.accentPrimary} />
              ) : query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={colors.textSecondary} />
                </Pressable>
              ) : null}
            </View>

            {results.length > 0 && (
              <View style={styles.resultsCard}>
                {results.map((item, idx) => (
                  <Pressable
                    key={`${item.name}-${item.countryCode}-${idx}`}
                    style={[
                      styles.resultRow,
                      idx > 0 && styles.resultBorder,
                    ]}
                    onPress={() => handlePickResult(item)}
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

            {/* Quick cities for selected country */}
            <Text style={styles.label}>CIUDADES FRECUENTES</Text>
            <View style={styles.pillRow}>
              {displayedCities.slice(0, 6).map((item) => {
                const active = item.name.toLowerCase() === city.name.toLowerCase();
                return (
                  <Pressable
                    key={item.name}
                    style={[styles.pill, active && styles.pillActive]}
                    onPress={() => {
                      setCity(item);
                      setNote(null);
                    }}
                  >
                    <Text style={[styles.pillText, active && styles.pillTextActive]}>
                      {item.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Quick country switcher */}
            <Text style={[styles.label, { marginTop: 14 }]}>CAMBIAR PAÍS</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.countryStrip}
            >
              {COUNTRIES.slice(0, 14).map((c) => {
                const active = c.code === country.code;
                return (
                  <Pressable
                    key={c.code}
                    style={[styles.countryChip, active && styles.pillActive]}
                    onPress={() => {
                      setCountry(c);
                      setCity(c.cities[0]);
                      setNote(null);
                    }}
                  >
                    <Text style={[styles.countryChipText, active && styles.pillTextActive]}>
                      {`${c.flag} ${c.name}`}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </ScrollView>

          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              (pressed || saving) && { opacity: 0.86 },
            ]}
            disabled={saving}
            onPress={() => void handleSave()}
          >
            <Text style={styles.saveText}>
              {saving ? 'Actualizando clima…' : `Guardar ${city.name}`}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.42)',
  },
  sheet: {
    maxHeight: '86%',
    backgroundColor: colors.bgCanvas,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderSubtle,
    alignSelf: 'center',
    marginBottom: 12,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 23,
    color: colors.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    maxHeight: 400,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: colors.bgSurface,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  summaryLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.3,
    color: colors.accentPrimaryHover,
  },
  summaryCity: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
    marginTop: 2,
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
  note: {
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    color: colors.accentPrimaryHover,
    marginBottom: 8,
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
    height: 44,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 13.5,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  resultsCard: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  resultBorder: {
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
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  pillActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  pillText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  pillTextActive: {
    color: colors.surfacePure,
  },
  countryStrip: {
    gap: 7,
    paddingBottom: 6,
  },
  countryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  countryChipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },
  saveBtn: {
    marginTop: 14,
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14,
    color: colors.surfacePure,
  },
});
