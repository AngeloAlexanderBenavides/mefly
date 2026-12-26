import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';

export interface RoutinePreset {
  occupation: string;
  subtitle: string;
  dressCode: string;
  contextTags: string[];
}

export const ROUTINE_PRESETS: ReadonlyArray<RoutinePreset> = [
  {
    occupation: 'Oficina o empresa',
    subtitle: 'Sastrería suave y capas ligeras',
    dressCode: 'Oficina',
    contextTags: ['Paso frío en interiores'],
  },
  {
    occupation: 'Universidad o clases',
    subtitle: 'Cómodo, práctico y versátil',
    dressCode: 'Casual',
    contextTags: ['Camino mucho'],
  },
  {
    occupation: 'Trabajo remoto / freelance',
    subtitle: 'Relajado con tops cuidados',
    dressCode: 'Smart Casual',
    contextTags: ['Reuniones / videollamadas'],
  },
  {
    occupation: 'En movimiento / calle',
    subtitle: 'Dinámico y calzado cómodo',
    dressCode: 'Casual',
    contextTags: ['Camino mucho', 'Horas al aire libre'],
  },
  {
    occupation: 'En casa / planes diarios',
    subtitle: 'Básicos suaves sin complicaciones',
    dressCode: 'Casual',
    contextTags: ['Comodidad ante todo'],
  },
  {
    occupation: 'Eventos y salidas',
    subtitle: 'Looks pulidos y de noche',
    dressCode: 'Formal',
    contextTags: ['Eventos y salidas'],
  },
];

interface StepRoutineContextProps {
  selectedOccupation: string;
  onSelectRoutine: (preset: RoutinePreset) => void;
  onNext: () => void;
}

export function StepRoutineContext({
  selectedOccupation,
  onSelectRoutine,
  onNext,
}: StepRoutineContextProps) {
  return (
    <View style={styles.root}>
      <View>
        <Text style={styles.overline}>TU DÍA A DÍA</Text>
        <Text style={styles.title}>¿Cómo suele ser tu rutina?</Text>
        <Text style={styles.subtitle}>
          Elige la opción más parecida para afinar tus recomendaciones.
        </Text>

        <View style={styles.list}>
          {ROUTINE_PRESETS.map((opt) => {
            const active = selectedOccupation === opt.occupation;
            return (
              <Pressable
                key={opt.occupation}
                style={({ pressed }) => [
                  styles.row,
                  active && styles.rowActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => onSelectRoutine(opt)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowTitle, active && styles.rowTitleActive]}>
                    {opt.occupation}
                  </Text>
                  <Text style={styles.rowSub}>{opt.subtitle}</Text>
                </View>
                <Ionicons
                  name={active ? 'checkmark-circle' : 'checkmark-outline'}
                  size={20}
                  color={active ? colors.accentPrimaryHover : colors.borderStrong}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable style={({ pressed }) => [styles.cta, pressed && styles.pressed]} onPress={onNext}>
        <Text style={styles.ctaText}>Siguiente →</Text>
      </Pressable>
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
    marginBottom: 22,
  },
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.3,
    borderColor: colors.borderSubtle,
  },
  rowActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  rowTextCol: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: fonts.uiMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  rowTitleActive: {
    fontFamily: fonts.uiSemiBold,
  },
  rowSub: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  ctaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14.5,
    color: colors.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
