import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DAYS_ES_SHORT } from '../../lib/formatters';
import { colors, fonts } from '../../theme/tokens';
import type { Garment, Outfit, WeatherData } from '../../types/models';
import { FlatlayCollage } from '../FlatlayCollage';

interface HomeWeekForecastProps {
  weather: WeatherData;
  wearLogs: Record<string, string>;
  outfits: Outfit[];
  garments: Garment[];
  onOpenCalendar: () => void;
}

export function HomeWeekForecast({
  weather,
  wearLogs,
  outfits,
  garments,
  onOpenCalendar,
}: HomeWeekForecastProps) {
  const forecastItems = useMemo(() => {
    return (weather.daily ?? []).slice(0, 4).map((d, idx) => {
      const dateObj = new Date(`${d.date}T12:00:00`);
      const assignedId = wearLogs[d.date];
      const outfit =
        outfits.find((o) => o.id === assignedId) ??
        outfits[idx % Math.max(1, outfits.length)];
      return {
        ...d,
        dow: DAYS_ES_SHORT[dateObj.getDay()],
        dayNum: dateObj.getDate(),
        isToday: idx === 0,
        outfit,
      };
    });
  }, [weather, wearLogs, outfits]);

  return (
    <View>
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Tu semana</Text>
        <Pressable onPress={onOpenCalendar}>
          <Text style={styles.sectionLink}>Calendario ›</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.weekStrip}
      >
        {forecastItems.map((d) => (
          <Pressable
            key={d.date}
            style={[styles.weatherCard, d.isToday && styles.weatherCardToday]}
            onPress={onOpenCalendar}
          >
            <View>
              <View style={styles.wcDateRow}>
                <Text style={styles.wcDow}>
                  {d.dow} <Text style={styles.wcNum}>{d.dayNum}</Text>
                </Text>
                {d.isToday && (
                  <View style={styles.todayPill}>
                    <Text style={styles.todayText}>Hoy</Text>
                  </View>
                )}
              </View>
              <Text style={styles.wcTemp}>
                {d.temp_max}° / {d.temp_min}° {d.icon}
              </Text>
            </View>
            <View style={styles.wcThumb}>
              {d.outfit && (
                <FlatlayCollage
                  itemIds={d.outfit.itemIds.slice(0, 3)}
                  garments={garments}
                  size={46}
                />
              )}
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: { fontFamily: fonts.editorial, fontSize: 19, color: colors.textPrimary },
  sectionLink: { fontFamily: fonts.uiBold, fontSize: 12, color: colors.accentPrimaryHover },
  weekStrip: { paddingHorizontal: 18, gap: 10, paddingBottom: 8 },
  weatherCard: {
    width: 204,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 18,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weatherCardToday: { borderColor: colors.accentPrimary },
  wcDateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  wcDow: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textPrimary },
  wcNum: { fontFamily: fonts.ui, color: colors.textSecondary },
  todayPill: {
    backgroundColor: colors.accentSoft,
    borderRadius: 99,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  todayText: { fontFamily: fonts.uiBold, fontSize: 9.5, color: colors.accentPrimaryHover },
  wcTemp: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.textPrimary, marginTop: 5 },
  wcThumb: {
    width: 48,
    height: 52,
    borderRadius: 11,
    backgroundColor: colors.bgSurface,
    overflow: 'hidden',
  },
});
