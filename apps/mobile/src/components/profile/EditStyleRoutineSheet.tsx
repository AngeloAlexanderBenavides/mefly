import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ROUTINE_PRESETS } from '../onboarding/StepRoutineContext';
import { colors, fonts, radii } from '../../theme/tokens';

const ARCHETYPES: ReadonlyArray<string> = [
  'Casual Chic',
  'Oficina',
  'Minimalista',
  'Noche',
];

interface EditStyleRoutineSheetProps {
  visible: boolean;
  initialArchetype: string;
  initialOccupation?: string;
  onClose: () => void;
  onSave: (patch: {
    archetype: string;
    occupation: string;
    dressCode: string;
    contextTags: string[];
  }) => Promise<void>;
}

export function EditStyleRoutineSheet({
  visible,
  initialArchetype,
  initialOccupation,
  onClose,
  onSave,
}: EditStyleRoutineSheetProps) {
  const insets = useSafeAreaInsets();
  const [archetype, setArchetype] = useState(initialArchetype || 'Casual Chic');
  const [occupation, setOccupation] = useState(
    initialOccupation || ROUTINE_PRESETS[0].occupation
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setArchetype(initialArchetype || 'Casual Chic');
    setOccupation(initialOccupation || ROUTINE_PRESETS[0].occupation);
  }, [visible, initialArchetype, initialOccupation]);

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        } as unknown as ViewStyle)
      : undefined;

  const handleSave = async () => {
    const preset =
      ROUTINE_PRESETS.find((r) => r.occupation === occupation) ??
      ROUTINE_PRESETS[0];
    setSaving(true);
    try {
      await onSave({
        archetype,
        occupation: preset.occupation,
        dressCode: preset.dressCode,
        contextTags: preset.contextTags,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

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
            <Text style={styles.title}>Estilo y rutina</Text>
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
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.label}>ESTILO PRINCIPAL</Text>
            <View style={styles.chipGrid}>
              {ARCHETYPES.map((item) => {
                const active = archetype === item;
                return (
                  <Pressable
                    key={item}
                    style={[styles.archChip, active && styles.archChipActive]}
                    onPress={() => setArchetype(item)}
                  >
                    <Text
                      style={[
                        styles.archChipText,
                        active && styles.archChipTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.label, { marginTop: 18 }]}>RUTINA DIARIA</Text>
            <View style={styles.routineList}>
              {ROUTINE_PRESETS.map((preset) => {
                const active = occupation === preset.occupation;
                return (
                  <Pressable
                    key={preset.occupation}
                    style={[
                      styles.routineRow,
                      active && styles.routineRowActive,
                    ]}
                    onPress={() => setOccupation(preset.occupation)}
                  >
                    <View
                      style={[
                        styles.iconBox,
                        active && styles.iconBoxActive,
                      ]}
                    >
                      <Ionicons
                        name={preset.icon}
                        size={17}
                        color={active ? '#FFFFFF' : colors.textSecondary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.routineTitle,
                          active && styles.routineTitleActive,
                        ]}
                      >
                        {preset.occupation}
                      </Text>
                      <Text style={styles.routineSub}>{preset.subtitle}</Text>
                    </View>
                    {active && (
                      <Ionicons
                        name="checkmark-circle"
                        size={19}
                        color={colors.textPrimary}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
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
              {saving ? 'Guardando…' : 'Guardar cambios'}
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
    maxHeight: 410,
  },
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.4,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  archChip: {
    width: '48.2%',
    paddingVertical: 12,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
  },
  archChipActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  archChipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  archChipTextActive: {
    color: colors.surfacePure,
  },
  routineList: {
    gap: 8,
    paddingBottom: 10,
  },
  routineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2D9CC',
    backgroundColor: colors.surfacePure,
  },
  routineRowActive: {
    backgroundColor: '#F7EAE6',
    borderColor: colors.textPrimary,
    borderWidth: 1.5,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: colors.accentPrimary,
  },
  routineTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  routineTitleActive: {
    fontFamily: fonts.uiBold,
  },
  routineSub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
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
