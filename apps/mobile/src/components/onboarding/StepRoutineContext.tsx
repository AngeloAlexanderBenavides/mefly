import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';

export interface RoutinePreset {
  occupation: string;
  shortTitle: string;
  subtitle: string;
  dressCode: string;
  contextTags: string[];
  icon: keyof typeof Ionicons.glyphMap;
  whisper: string;
}

export const ROUTINE_PRESETS: ReadonlyArray<RoutinePreset> = [
  {
    occupation: 'Oficina o empresa',
    shortTitle: 'Oficina',
    subtitle: 'Sastrería suave y capas ligeras',
    dressCode: 'Oficina',
    contextTags: ['Paso frío en interiores'],
    icon: 'briefcase-outline',
    whisper:
      'combinaremos elegancia relajada para que pases de una reunión a un café sin cambiar de outfit.',
  },
  {
    occupation: 'Universidad o clases',
    shortTitle: 'Universidad',
    subtitle: 'Cómodo, práctico y versátil',
    dressCode: 'Casual',
    contextTags: ['Camino mucho'],
    icon: 'book-outline',
    whisper:
      'piezas prácticas que aguantan todo el día en movimiento sin perder tu toque personal.',
  },
  {
    occupation: 'Trabajo remoto / freelance',
    shortTitle: 'Remoto',
    subtitle: 'Relajado con tops cuidados',
    dressCode: 'Smart Casual',
    contextTags: ['Reuniones / videollamadas'],
    icon: 'laptop-outline',
    whisper:
      'suavidad total con cuellos y capas cuidadas para cuando enciendas la cámara.',
  },
  {
    occupation: 'En movimiento / calle',
    shortTitle: 'En movimiento',
    subtitle: 'Dinámico y calzado cómodo',
    dressCode: 'Casual',
    contextTags: ['Camino mucho', 'Horas al aire libre'],
    icon: 'time-outline',
    whisper:
      'básicos livianos y calzado cómodo pensados para caminar la ciudad sin límites.',
  },
  {
    occupation: 'En casa / planes diarios',
    shortTitle: 'En casa',
    subtitle: 'Básicos suaves sin esfuerzo',
    dressCode: 'Casual',
    contextTags: ['Comodidad ante todo'],
    icon: 'home-outline',
    whisper:
      'confort elevado con siluetas limpias que te hacen sentir bien contigo misma.',
  },
  {
    occupation: 'Eventos y salidas',
    shortTitle: 'Salidas',
    subtitle: 'Looks pulidos y de noche',
    dressCode: 'Formal',
    contextTags: ['Eventos y salidas'],
    icon: 'sparkles-outline',
    whisper:
      'prendas clave listas para transformar tu tarde en una salida especial.',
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
  const activePreset =
    ROUTINE_PRESETS.find((r) => r.occupation === selectedOccupation) ?? ROUTINE_PRESETS[0];

  return (
    <View style={styles.root}>
      <View>
        <Text style={styles.overline}>CAPÍTULO III · TU RITMO</Text>
        <Text style={styles.title}>
          {'¿Cómo suele ser '}
          <Text style={styles.titleItalic}>tu día</Text>
          {'?'}
        </Text>
        <Text style={styles.subtitle}>
          Tu ropa debe acompañar tu ritmo. Elige el escenario que más se repite en tu semana.
        </Text>

        {/* Crisp 2x3 Routine Card Grid */}
        <View style={styles.grid}>
          {ROUTINE_PRESETS.map((opt) => {
            const active = selectedOccupation === opt.occupation;
            return (
              <Pressable
                key={opt.occupation}
                style={({ pressed }) => [
                  styles.card,
                  active && styles.cardActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => onSelectRoutine(opt)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.iconBox, active && styles.iconBoxActive]}>
                    <Ionicons
                      name={opt.icon}
                      size={18}
                      color={active ? colors.accentPrimaryHover : colors.textPrimary}
                    />
                  </View>
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active && <Ionicons name="checkmark" size={11} color="#FFFFFF" />}
                  </View>
                </View>

                <View>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {opt.occupation === 'Oficina o empresa' || opt.occupation === 'Eventos y salidas'
                      ? opt.occupation
                      : opt.shortTitle === 'Remoto'
                        ? 'Remoto / freelance'
                        : opt.shortTitle === 'En casa'
                          ? 'En casa / diario'
                          : opt.shortTitle}
                  </Text>
                  <Text style={styles.cardSub} numberOfLines={2}>
                    {opt.subtitle}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.whisperBox}>
          <Text style={styles.whisperText}>
            <Text style={styles.whisperBold}>Tu sello diario: </Text>
            {activePreset.whisper}
          </Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        onPress={onNext}
      >
        <Text style={styles.ctaText}>Ver lo que preparamos →</Text>
      </Pressable>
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
    marginBottom: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  card: {
    width: '48.2%',
    minHeight: 118,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 18,
    padding: 14,
    justifyContent: 'space-between',
    gap: 10,
  },
  cardActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: colors.surfacePure,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  cardTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  cardSub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    lineHeight: 15,
    color: colors.textSecondary,
  },
  whisperBox: {
    borderLeftWidth: 2,
    borderLeftColor: colors.accentPrimary,
    paddingVertical: 5,
    paddingLeft: 12,
  },
  whisperText: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  whisperBold: {
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 22,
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
