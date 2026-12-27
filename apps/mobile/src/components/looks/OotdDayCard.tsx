import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';
import { MagazineCard } from '../magazine/MagazineCard';
import { MagazineTemplatePicker } from '../magazine/MagazineTemplatePicker';
import {
  MagazineLookData,
  MagazineTemplate,
  resolveGarmentCutout,
} from '../magazine/magazineTypes';

interface OotdDayCardProps {
  look: MagazineLookData;
  isFuture: boolean;
  dayStatus: 'logged' | 'planned' | 'empty';
  template: MagazineTemplate;
  onSelectTemplate: (tpl: MagazineTemplate) => void;
  photoUri?: string | null;
  onPickPhoto: () => void;
  onResetPhoto: () => void;
  onSwapLook: () => void;
  onToggleLogged: () => void;
  onOpenShare: () => void;
}

export function OotdDayCard({
  look,
  isFuture,
  dayStatus,
  template,
  onSelectTemplate,
  photoUri,
  onPickPhoto,
  onResetPhoto,
  onSwapLook,
  onToggleLogged,
  onOpenShare,
}: OotdDayCardProps) {
  const [viewMode, setViewMode] = useState<'revista' | 'list'>('revista');
  const isLogged = dayStatus === 'logged';
  const isPlanned = dayStatus === 'planned';
  const countLabel = `${look.items.length} ${look.items.length === 1 ? 'prenda' : 'prendas'}`;

  const logLabel = isFuture
    ? isPlanned
      ? 'Planeado'
      : 'Planear día'
    : isLogged
      ? 'Registrado'
      : 'Usé este look';

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.headLeft}>
          <Text style={styles.title} numberOfLines={1}>
            {look.title}
          </Text>
          <View style={styles.subRow}>
            <Text style={styles.sub}>{`${countLabel} · ${look.styleLabel}`}</Text>
            {isLogged && (
              <View style={styles.loggedBadge}>
                <Ionicons name="checkmark" size={11} color={colors.success} />
                <Text style={styles.loggedText}>Usado</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.viewToggle}>
          <Pressable
            style={[styles.vtBtn, viewMode === 'revista' && styles.vtBtnActive]}
            onPress={() => setViewMode('revista')}
          >
            <Text style={[styles.vtText, viewMode === 'revista' && styles.vtTextActive]}>
              Revista
            </Text>
          </Pressable>
          <Pressable
            style={[styles.vtBtn, viewMode === 'list' && styles.vtBtnActive]}
            onPress={() => setViewMode('list')}
          >
            <Text style={[styles.vtText, viewMode === 'list' && styles.vtTextActive]}>
              Prendas
            </Text>
          </Pressable>
        </View>
      </View>

      {viewMode === 'revista' ? (
        <View style={styles.magazineSection}>
          <MagazineTemplatePicker
            template={template}
            onSelectTemplate={onSelectTemplate}
            hasCustomPhoto={Boolean(photoUri)}
            onPickPhoto={onPickPhoto}
            onResetPhoto={onResetPhoto}
          />
          <MagazineCard template={template} look={look} photoUri={photoUri} maxWidth={318} />
        </View>
      ) : (
        <View style={styles.listSection}>
          {look.items.map((g) => (
            <View key={g.id} style={styles.garmentRow}>
              <View style={styles.garmentThumb}>
                <Image
                  source={resolveGarmentCutout(g)}
                  style={styles.thumbImg}
                  resizeMode="contain"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.garmentName} numberOfLines={1}>
                  {g.name}
                </Text>
                <Text style={styles.garmentMeta}>{`${g.category} · ${g.color}`}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.btnOutline, pressed && styles.pressed]}
          onPress={onSwapLook}
        >
          <Text style={styles.btnOutlineText}>Otro look</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnLog,
            (isLogged || (isFuture && isPlanned)) && styles.btnLogDone,
            pressed && styles.pressed,
          ]}
          onPress={onToggleLogged}
        >
          <Ionicons
            name="checkmark"
            size={14}
            color={isLogged || (isFuture && isPlanned) ? colors.success : colors.surfacePure}
          />
          <Text
            style={[
              styles.btnLogText,
              (isLogged || (isFuture && isPlanned)) && styles.btnLogTextDone,
            ]}
            numberOfLines={1}
          >
            {logLabel}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnShare,
            isLogged && styles.btnShareHighlighted,
            pressed && styles.pressed,
          ]}
          onPress={onOpenShare}
        >
          <Ionicons
            name="share-outline"
            size={14}
            color={isLogged ? colors.surfacePure : colors.textPrimary}
          />
          <Text
            style={[styles.btnShareText, isLogged && styles.btnShareTextHighlighted]}
            numberOfLines={1}
          >
            Share
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    padding: 15,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 24,
    shadowColor: '#18181A',
    shadowOpacity: 0.04,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 12,
  },
  headLeft: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 3,
  },
  sub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  loggedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.successSoft,
  },
  loggedText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.success,
  },
  viewToggle: {
    flexDirection: 'row',
    padding: 3,
    backgroundColor: colors.bgSurface,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  vtBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
  },
  vtBtnActive: {
    backgroundColor: colors.surfacePure,
    shadowColor: '#18181A',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  vtText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  vtTextActive: {
    color: colors.textPrimary,
  },
  magazineSection: {
    gap: 10,
    marginBottom: 14,
  },
  listSection: {
    gap: 8,
    marginBottom: 14,
  },
  garmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 14,
  },
  garmentThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.bgSurface,
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  garmentName: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  garmentMeta: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  btnOutline: {
    borderRadius: radii.pill,
    paddingVertical: 11,
    paddingHorizontal: 12,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOutlineText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },
  btnLog: {
    flex: 1.15,
    flexDirection: 'row',
    gap: 5,
    borderRadius: radii.pill,
    paddingVertical: 11,
    paddingHorizontal: 10,
    backgroundColor: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLogDone: {
    backgroundColor: colors.bgSurface,
    borderColor: colors.borderSubtle,
  },
  btnLogText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.surfacePure,
  },
  btnLogTextDone: {
    color: colors.success,
  },
  btnShare: {
    flex: 0.9,
    flexDirection: 'row',
    gap: 5,
    borderRadius: radii.pill,
    paddingVertical: 11,
    paddingHorizontal: 10,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnShareHighlighted: {
    backgroundColor: colors.accentPrimary,
    shadowColor: '#C98A7E',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  btnShareText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textPrimary,
  },
  btnShareTextHighlighted: {
    color: colors.surfacePure,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});
