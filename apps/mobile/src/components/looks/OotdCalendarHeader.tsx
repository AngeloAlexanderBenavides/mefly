import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii } from '../../theme/tokens';

export interface WeekDayItem {
  iso: string;
  dow: string;
  num: number;
  label: string;
  shortDate: string;
  isToday: boolean;
  isFuture: boolean;
  status: 'logged' | 'planned' | 'empty';
}

interface OotdCalendarHeaderProps {
  tempC: number;
  weatherIcon: string;
  weatherCondition: string;
  selectedDay: WeekDayItem;
  reminderEnabled: boolean;
  onToggleReminder: () => void;
  weekDays: WeekDayItem[];
  selectedIso: string;
  onSelectDay: (iso: string) => void;
  loggedCount: number;
}

export function OotdCalendarHeader({
  tempC,
  weatherIcon,
  weatherCondition,
  selectedDay,
  reminderEnabled,
  onToggleReminder,
  weekDays,
  selectedIso,
  onSelectDay,
  loggedCount,
}: OotdCalendarHeaderProps) {
  const streakLabel = `${loggedCount} ${loggedCount === 1 ? 'look usado' : 'looks usados'} esta semana`;

  return (
    <View>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.temp}>
            {`${tempC}°C `}
            <Text style={styles.weatherIcon}>{weatherIcon}</Text>
          </Text>
          <Text style={styles.dateSub}>
            {`${selectedDay.label} · ${selectedDay.isFuture ? 'Planeado' : weatherCondition}`}
          </Text>
        </View>

        <Pressable
          style={[styles.reminderPill, reminderEnabled && styles.reminderPillOn]}
          onPress={onToggleReminder}
          accessibilityRole="switch"
          accessibilityState={{ checked: reminderEnabled }}
        >
          <Text style={[styles.reminderText, reminderEnabled && styles.reminderTextOn]}>
            {reminderEnabled ? '🔔 Recordatorio' : '🔕 Silenciado'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.streakBanner}>
        <Text style={styles.streakLeft}>{`✨ ${streakLabel}`}</Text>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={styles.dotSolid} />
            <Text style={styles.legendText}>Usado</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.dotHollow} />
            <Text style={styles.legendText}>Planeado</Text>
          </View>
        </View>
      </View>

      <View style={styles.weekStrip}>
        {weekDays.map((d) => {
          const active = d.iso === selectedIso;
          return (
            <Pressable
              key={d.iso}
              style={styles.dayBtn}
              onPress={() => onSelectDay(d.iso)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.dayName, active && styles.dayNameActive]}>{d.dow}</Text>
              <View style={[styles.dayNumWrap, active && styles.dayNumWrapActive]}>
                <Text style={[styles.dayNum, active && styles.dayNumActive]}>{d.num}</Text>
              </View>
              <View
                style={[
                  styles.statusDot,
                  d.status === 'logged' && styles.statusLogged,
                  d.status === 'planned' && styles.statusPlanned,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 2,
    paddingBottom: 12,
    gap: 10,
  },
  temp: {
    fontFamily: fonts.editorial,
    fontSize: 27,
    lineHeight: 30,
    color: colors.textPrimary,
  },
  weatherIcon: {
    fontFamily: fonts.ui,
    fontSize: 22,
  },
  dateSub: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  reminderPill: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
  },
  reminderPillOn: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  reminderText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  reminderTextOn: {
    color: colors.textPrimary,
  },
  streakBanner: {
    marginHorizontal: 16,
    marginBottom: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors.bgSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  streakLeft: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dotSolid: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentPrimary,
  },
  dotHollow: {
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: colors.accentPrimary,
  },
  legendText: {
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.textSecondary,
  },
  weekStrip: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingTop: 2,
    paddingBottom: 14,
  },
  dayBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
  },
  dayName: {
    fontFamily: fonts.uiMedium,
    fontSize: 11,
    color: colors.textSecondary,
  },
  dayNameActive: {
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  dayNumWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumWrapActive: {
    backgroundColor: colors.accentPrimary,
    shadowColor: '#C98A7E',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  dayNum: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  dayNumActive: {
    color: colors.surfacePure,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },
  statusLogged: {
    backgroundColor: colors.accentPrimary,
  },
  statusPlanned: {
    borderWidth: 1.5,
    borderColor: colors.accentPrimary,
  },
});
