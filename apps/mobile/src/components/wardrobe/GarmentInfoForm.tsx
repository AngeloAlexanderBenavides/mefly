import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';
import type {
  Garment,
  GarmentCategory,
  GarmentSeason,
  LaundryStatus,
} from '../../types/models';

const CATEGORIES: GarmentCategory[] = [
  'Tops',
  'Abrigos',
  'Inferiores',
  'Vestidos',
  'Calzado',
  'Accesorios',
];

export const SEASON_OPTIONS: ReadonlyArray<{
  key: GarmentSeason;
  label: string;
  warmth: number;
}> = [
  { key: 'all', label: 'Todo el año', warmth: 2 },
  { key: 'warm', label: 'Calor', warmth: 1 },
  { key: 'mild', label: 'Templado', warmth: 2 },
  { key: 'cold', label: 'Frío', warmth: 3 },
];

interface GarmentInfoFormProps {
  garment: Garment;
  name: string;
  setName: (val: string) => void;
  category: GarmentCategory;
  setCategory: (val: GarmentCategory) => void;
  laundryStatus: LaundryStatus;
  setLaundryStatus: (val: LaundryStatus) => void;
  season: GarmentSeason;
  setSeason: (val: GarmentSeason) => void;
  color: string;
  setColor: (val: string) => void;
  brand: string;
  setBrand: (val: string) => void;
  notes: string;
  setNotes: (val: string) => void;
  usesLabel: string;
  saving: boolean;
  onSave: () => void;
}

export function GarmentInfoForm({
  garment,
  name,
  setName,
  category,
  setCategory,
  laundryStatus,
  setLaundryStatus,
  season,
  setSeason,
  color,
  setColor,
  brand,
  setBrand,
  notes,
  setNotes,
  usesLabel,
  saving,
  onSave,
}: GarmentInfoFormProps) {
  return (
    <View style={styles.formCard}>
      <View style={styles.field}>
        <Text style={styles.label}>Nombre</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ej. Blazer beige oversize"
          placeholderTextColor={colors.textSecondary}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Categoría</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <Pressable
                key={c}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Estado</Text>
        <View style={styles.toggleRow}>
          <Pressable
            style={[
              styles.togglePill,
              laundryStatus === 'clean' && styles.togglePillCleanActive,
            ]}
            onPress={() => setLaundryStatus('clean')}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={15}
              color={laundryStatus === 'clean' ? colors.success : colors.textSecondary}
            />
            <Text
              style={[
                styles.toggleText,
                laundryStatus === 'clean' && styles.toggleTextActive,
              ]}
            >
              Limpia
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.togglePill,
              laundryStatus === 'laundry' && styles.togglePillLaundryActive,
            ]}
            onPress={() => setLaundryStatus('laundry')}
          >
            <Ionicons
              name="water-outline"
              size={15}
              color={
                laundryStatus === 'laundry'
                  ? colors.accentPrimaryHover
                  : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.toggleText,
                laundryStatus === 'laundry' && styles.toggleTextLaundryActive,
              ]}
            >
              En lavandería
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Temporada / Clima</Text>
        <View style={styles.seasonGrid}>
          {SEASON_OPTIONS.map((opt) => {
            const active = season === opt.key;
            return (
              <Pressable
                key={opt.key}
                style={[styles.chip, styles.seasonChip, active && styles.chipActive]}
                onPress={() => setSeason(opt.key)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Color</Text>
        <View style={styles.colorInputRow}>
          <View
            style={[
              styles.colorSwatch,
              { backgroundColor: garment.colorHex || '#D8CCBC' },
            ]}
          />
          <TextInput
            value={color}
            onChangeText={setColor}
            placeholder="Ej. Beige, Negro, Celeste"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { flex: 1 }]}
          />
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Marca (opcional)</Text>
        <TextInput
          value={brand}
          onChangeText={setBrand}
          placeholder="Ej. Zara, Mango, Local"
          placeholderTextColor={colors.textSecondary}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Notas (opcional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Ej. Queda genial con tenis blancos o blazer"
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, styles.textArea]}
          multiline
        />
      </View>

      <View style={styles.usageRow}>
        <Ionicons name="repeat-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.usageStat}>{`${usesLabel} en tus looks`}</Text>
      </View>

      <Pressable
        style={[styles.saveBtn, saving && { opacity: 0.7 }]}
        onPress={onSave}
        disabled={saving}
      >
        <Text style={styles.saveBtnText}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    padding: 16,
    gap: 14,
  },
  field: { gap: 6 },
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  input: {
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.textPrimary,
  },
  textArea: { minHeight: 74, textAlignVertical: 'top' },
  chipRow: { gap: 7 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  chipActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  chipText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.surfacePure },
  toggleRow: { flexDirection: 'row', gap: 8 },
  togglePill: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  togglePillCleanActive: { backgroundColor: colors.successSoft, borderColor: colors.success },
  togglePillLaundryActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  toggleText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  toggleTextActive: { color: colors.success },
  toggleTextLaundryActive: { color: colors.accentPrimaryHover },
  seasonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  seasonChip: { minWidth: '46%', flex: 1, alignItems: 'center' },
  colorInputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colorSwatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  usageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 2,
  },
  usageStat: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },
  saveBtn: {
    backgroundColor: colors.accentPrimary,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: { fontFamily: fonts.uiSemiBold, fontSize: 14, color: colors.surfacePure },
});
