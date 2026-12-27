import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii } from '../../theme/tokens';
import type { PhotoCandidate } from '../../types/models';

interface ExtractedGarmentsViewProps {
  mode: 'outfit' | 'single';
  candidates: PhotoCandidate[];
  note: string | null;
  saving: boolean;
  onToggleCandidate: (idx: number) => void;
  onUpdateName: (idx: number, name: string) => void;
  onRetake: () => void;
  onSave: (equipImmediately: boolean) => void;
}

export function ExtractedGarmentsView({
  mode,
  candidates,
  note,
  saving,
  onToggleCandidate,
  onUpdateName,
  onRetake,
  onSave,
}: ExtractedGarmentsViewProps) {
  const insets = useSafeAreaInsets();
  const selectedCount = candidates.filter((c) => c.selected !== false).length;
  const countLabel = `${candidates.length} ${candidates.length === 1 ? 'pieza limpia' : 'piezas limpias'}`;
  const isSingleCard = mode === 'single' || candidates.length === 1;

  return (
    <View style={[styles.root, { paddingTop: Math.max(16, insets.top + 8) }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Prendas listas</Text>
        <Pressable
          style={({ pressed }) => [styles.retakeBtn, pressed && styles.pressed]}
          onPress={onRetake}
          disabled={saving}
        >
          <Text style={styles.retakeText}>Repetir</Text>
        </Pressable>
      </View>

      <Text style={styles.sub}>
        {note ||
          (isSingleCard
            ? 'Recorte listo sin fondo. Puedes editar el nombre antes de guardar.'
            : `Extraímos ${countLabel}. Toca para desmarcar o edita el nombre.`)}
      </Text>

      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {candidates.map((c, idx) => {
          const checked = c.selected !== false;
          return (
            <Pressable
              key={`${c.slot}-${idx}`}
              style={[
                styles.card,
                isSingleCard && styles.cardFull,
                checked && styles.cardSelected,
              ]}
              onPress={() => onToggleCandidate(idx)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
            >
              <View style={[styles.checkCircle, checked && styles.checkCircleActive]}>
                {checked && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
              </View>

              <View style={[styles.thumb, isSingleCard && styles.thumbLarge]}>
                {c.cutout_data_url ? (
                  <Image
                    source={{ uri: c.cutout_data_url }}
                    style={styles.cutoutImg}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={[styles.colorDot, { backgroundColor: c.color_hex }]} />
                )}
              </View>

              <Pressable
                onPress={(e) => e.stopPropagation()}
                style={styles.meta}
              >
                <TextInput
                  value={c.name}
                  onChangeText={(txt) => onUpdateName(idx, txt)}
                  placeholder="Nombre de la prenda"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.nameInput}
                  selectTextOnFocus
                />
                <Text style={styles.catText} numberOfLines={1}>
                  {`${c.category} · ${c.color}`}
                </Text>
              </Pressable>
            </Pressable>
          );
        })}

        <View style={styles.privacyRow}>
          <Ionicons name="lock-closed-outline" size={13} color={colors.textSecondary} />
          <Text style={styles.privacyText}>
            Solo guardamos tus recortes en tu clóset privado
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(22, insets.bottom + 14) }]}>
        <Pressable
          style={[
            styles.btnSave,
            (selectedCount === 0 || saving) && styles.btnDisabled,
          ]}
          onPress={() => onSave(true)}
          disabled={selectedCount === 0 || saving}
        >
          <Text style={styles.btnSaveText}>
            {saving
              ? 'Guardando…'
              : selectedCount === 0
                ? 'Selecciona al menos una prenda'
                : `Guardar ${selectedCount} ${selectedCount === 1 ? 'prenda' : 'prendas'} en mi clóset`}
          </Text>
        </Pressable>

        {selectedCount > 0 && !saving && (
          <Pressable
            style={styles.secondaryLink}
            onPress={() => onSave(false)}
          >
            <Text style={styles.secondaryLinkText}>Solo guardar en Mi Armario</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  header: {
    paddingHorizontal: 22,
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 25,
    color: colors.textPrimary,
  },
  retakeBtn: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  retakeText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  sub: {
    paddingHorizontal: 22,
    paddingBottom: 14,
    fontFamily: fonts.ui,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  grid: {
    paddingHorizontal: 22,
    paddingBottom: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '48%',
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 18,
    padding: 10,
    gap: 8,
    position: 'relative',
  },
  cardFull: {
    width: '100%',
  },
  cardSelected: {
    borderWidth: 1.5,
    borderColor: colors.accentPrimary,
  },
  checkCircle: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleActive: {
    backgroundColor: colors.accentPrimary,
    borderColor: colors.accentPrimary,
  },
  thumb: {
    height: 132,
    borderRadius: 12,
    backgroundColor: colors.bgCanvas,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbLarge: {
    height: 220,
  },
  cutoutImg: {
    width: '100%',
    height: '100%',
  },
  colorDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  meta: {
    gap: 2,
  },
  nameInput: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
    paddingVertical: 2,
    paddingHorizontal: 0,
  },
  catText: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.textSecondary,
  },
  privacyRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 6,
  },
  privacyText: {
    fontFamily: fonts.uiMedium,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  footer: {
    paddingHorizontal: 22,
    paddingTop: 12,
    backgroundColor: colors.bgCanvas,
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 204, 188, 0.45)',
  },
  btnSave: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.45,
  },
  btnSaveText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14.5,
    color: colors.surfacePure,
  },
  secondaryLink: {
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryLinkText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.8,
  },
});
