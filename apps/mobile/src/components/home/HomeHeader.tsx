import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LOGO_CLEAN } from '../../lib/fashionAssets';
import { resolveWeatherIonicon } from '../../lib/formatters';
import { MOOD_OPTIONS } from '../../lib/starterCloset';
import { colors, fonts, radii } from '../../theme/tokens';
import type { WeatherData } from '../../types/models';

interface HomeHeaderProps {
  greetingLabel: string;
  cityName: string;
  weather: WeatherData;
  isGuest: boolean;
  showMoodStrip: boolean;
  mood: string;
  onPressWeather: () => void;
  onPressHelp: () => void;
  onPressLogin: () => void;
  onSelectMood: (mood: string) => void;
}

export function HomeHeader({
  greetingLabel,
  cityName,
  weather,
  isGuest,
  showMoodStrip,
  mood,
  onPressWeather,
  onPressHelp,
  onPressLogin,
  onSelectMood,
}: HomeHeaderProps) {
  return (
    <View>
      <View style={styles.header}>
        <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
        <View style={styles.headerRight}>
          <Pressable
            style={styles.weatherPill}
            onPress={onPressWeather}
            accessibilityLabel="Clima actual, tocar para actualizar"
          >
            <Ionicons
              name={resolveWeatherIonicon(weather.current.weather_code, weather.flags.rain_risk)}
              size={13}
              color={colors.textSecondary}
            />
            <Text style={styles.weatherPillText} numberOfLines={1}>
              {`${weather.current.temp_c}°C · ${cityName}`}
            </Text>
          </Pressable>
          <Pressable
            style={styles.helpBtn}
            onPress={onPressHelp}
            accessibilityLabel="Ver tutorial de inicio"
          >
            <Text style={styles.helpBtnText}>?</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.greetingRow}>
        <Text style={styles.greetingText}>{greetingLabel}</Text>
        {isGuest && (
          <Pressable style={styles.loginHint} onPress={onPressLogin}>
            <Text style={styles.loginHintText}>Iniciar sesión ›</Text>
          </Pressable>
        )}
      </View>

      {showMoodStrip && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodStrip}
        >
          {MOOD_OPTIONS.map((m) => {
            const active = mood === m;
            return (
              <Pressable
                key={m}
                style={[styles.moodPill, active && styles.moodPillActive]}
                onPress={() => onSelectMood(m)}
              >
                <Text style={[styles.moodText, active && styles.moodTextActive]}>{m}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 8,
  },
  logo: { width: 96, height: 40 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  weatherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    maxWidth: 158,
  },
  weatherPillText: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.textSecondary },
  helpBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpBtnText: { fontFamily: fonts.uiBold, fontSize: 13.5, color: colors.textPrimary },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 10,
  },
  greetingText: { fontFamily: fonts.editorial, fontSize: 21, color: colors.textPrimary },
  loginHint: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: radii.pill },
  loginHintText: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.accentPrimaryHover },
  moodStrip: { paddingHorizontal: 16, paddingVertical: 8, gap: 7 },
  moodPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
  },
  moodPillActive: { backgroundColor: colors.textPrimary },
  moodText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  moodTextActive: { color: colors.textInverse },
});
