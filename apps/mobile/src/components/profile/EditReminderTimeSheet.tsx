import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii } from '../../theme/tokens';

export function formatReminderTime(hhmm?: string): string {
  const raw = (hhmm || '07:30').trim();
  const m = raw.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if (!m) return '7:30 AM';
  const h24 = parseInt(m[1], 10);
  const mins = m[2];
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins} ${period}`;
}

function parse24To12(hhmm?: string): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  const raw = (hhmm || '07:30').trim();
  const m = raw.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if (!m) return { hour12: 7, minute: 30, period: 'AM' };
  const h24 = parseInt(m[1], 10);
  const minute = parseInt(m[2], 10);
  return {
    hour12: h24 % 12 === 0 ? 12 : h24 % 12,
    minute,
    period: h24 >= 12 ? 'PM' : 'AM',
  };
}

function to24String(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

const PRESETS = [
  '06:00',
  '06:30',
  '07:00',
  '07:30',
  '08:00',
  '08:30',
  '09:00',
  '10:00',
] as const;

interface EditReminderTimeSheetProps {
  visible: boolean;
  initialTime: string;
  enabled: boolean;
  onClose: () => void;
  onSave: (time24: string, enabled: boolean) => Promise<void>;
}

export function EditReminderTimeSheet({
  visible,
  initialTime,
  onClose,
  onSave,
}: EditReminderTimeSheetProps) {
  const insets = useSafeAreaInsets();
  const [hour12, setHour12] = useState(7);
  const [minute, setMinute] = useState(30);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const parsed = parse24To12(initialTime);
    setHour12(parsed.hour12);
    setMinute(parsed.minute);
    setPeriod(parsed.period);
  }, [visible, initialTime]);

  const current24 = to24String(hour12, minute, period);

  const stepHour = (delta: number) => {
    setHour12((h) => ((h - 1 + delta + 12) % 12) + 1);
  };

  const stepMinute = (delta: number) => {
    setMinute((m) => (m + delta + 60) % 60);
  };

  const applyPreset = (p: string) => {
    const parsed = parse24To12(p);
    setHour12(parsed.hour12);
    setMinute(parsed.minute);
    setPeriod(parsed.period);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(current24, true);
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
            <Text style={styles.title}>Hora del recordatorio</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={16} color={colors.textPrimary} />
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            Elige a qué hora quieres recibir tu sugerencia de look según el clima de tu ciudad.
          </Text>

          {/* Fine custom stepper */}
          <View style={styles.stepperCard}>
            <View style={styles.unitCol}>
              <Pressable style={styles.stepBtn} onPress={() => stepHour(1)}>
                <Ionicons name="chevron-up" size={18} color={colors.textPrimary} />
              </Pressable>
              <Text style={styles.timeNum}>{String(hour12).padStart(2, '0')}</Text>
              <Pressable style={styles.stepBtn} onPress={() => stepHour(-1)}>
                <Ionicons name="chevron-down" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>

            <Text style={styles.colon}>:</Text>

            <View style={styles.unitCol}>
              <Pressable style={styles.stepBtn} onPress={() => stepMinute(5)}>
                <Ionicons name="chevron-up" size={18} color={colors.textPrimary} />
              </Pressable>
              <Text style={styles.timeNum}>{String(minute).padStart(2, '0')}</Text>
              <Pressable style={styles.stepBtn} onPress={() => stepMinute(-5)}>
                <Ionicons name="chevron-down" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.periodCol}>
              {(['AM', 'PM'] as const).map((p) => {
                const active = period === p;
                return (
                  <Pressable
                    key={p}
                    style={[styles.periodBtn, active && styles.periodBtnActive]}
                    onPress={() => setPeriod(p)}
                  >
                    <Text
                      style={[
                        styles.periodText,
                        active && styles.periodTextActive,
                      ]}
                    >
                      {p}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text style={styles.label}>HORARIOS SUGERIDOS</Text>
          <View style={styles.presetGrid}>
            {PRESETS.map((p) => {
              const active = current24 === p;
              return (
                <Pressable
                  key={p}
                  style={[styles.presetChip, active && styles.presetChipActive]}
                  onPress={() => applyPreset(p)}
                >
                  <Text
                    style={[
                      styles.presetText,
                      active && styles.presetTextActive,
                    ]}
                  >
                    {formatReminderTime(p)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              (pressed || saving) && { opacity: 0.86 },
            ]}
            disabled={saving}
            onPress={() => void handleSave()}
          >
            <Text style={styles.saveText}>
              {saving ? 'Guardando…' : `Guardar ${formatReminderTime(current24)}`}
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
    marginBottom: 6,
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
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  stepperCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 16,
  },
  unitCol: {
    alignItems: 'center',
    gap: 4,
  },
  stepBtn: {
    width: 40,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeNum: {
    fontFamily: fonts.editorial,
    fontSize: 34,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    minWidth: 52,
    textAlign: 'center',
  },
  colon: {
    fontFamily: fonts.editorial,
    fontSize: 30,
    color: colors.accentPrimaryHover,
  },
  periodCol: {
    gap: 6,
    marginLeft: 8,
  },
  periodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
  },
  periodBtnActive: {
    backgroundColor: colors.textPrimary,
  },
  periodText: {
    fontFamily: fonts.uiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  periodTextActive: {
    color: colors.surfacePure,
  },
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  presetChip: {
    width: '22.8%',
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
  },
  presetChipActive: {
    backgroundColor: '#F3E5E1',
    borderColor: colors.accentPrimary,
  },
  presetText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  presetTextActive: {
    color: colors.textPrimary,
  },
  saveBtn: {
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
