import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Profile } from '../../types/models';

interface ProfileIdentityCardProps {
  profile: Profile;
  garmentCount: number;
  outfitCount: number;
  ootdDaysCount: number;
  uploadingAvatar: boolean;
  onPickAvatar: () => void;
  onPressShare: () => void;
  onPressEdit: () => void;
}

function buildHandleSlug(firstName: string): string {
  return firstName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 18);
}

function shortOccupationLabel(raw?: string): string | null {
  if (!raw) return null;
  if (raw.toLowerCase().includes('oficina')) return 'Oficina moderna';
  if (raw.toLowerCase().includes('universidad')) return 'Universidad';
  if (raw.toLowerCase().includes('remoto') || raw.toLowerCase().includes('freelance')) return 'Trabajo remoto';
  if (raw.toLowerCase().includes('movimiento')) return 'En movimiento';
  if (raw.toLowerCase().includes('casa')) return 'En casa';
  if (raw.toLowerCase().includes('evento') || raw.toLowerCase().includes('salida')) return 'Salidas';
  return raw;
}

export function ProfileIdentityCard({
  profile,
  garmentCount,
  outfitCount,
  ootdDaysCount,
  uploadingAvatar,
  onPickAvatar,
  onPressShare,
  onPressEdit,
}: ProfileIdentityCardProps) {
  const firstName =
    (profile.firstName || profile.displayName || '').trim().split(/\s+/)[0] ||
    'Invitada';
  const isGuestName = firstName.toLowerCase() === 'invitada';
  const displayName = isGuestName
    ? 'Tu perfil'
    : (profile.firstName || profile.displayName).trim();

  const slug = !isGuestName ? buildHandleSlug(firstName) : '';
  const locationLabel = [profile.city?.name, profile.country]
    .filter(Boolean)
    .join(', ');
  const handleLine = slug
    ? `@${slug}.estilo${locationLabel ? ` · ${locationLabel}` : ''}`
    : locationLabel || 'Completa tu estilo';

  const occupationBadge = shortOccupationLabel(profile.occupation);

  return (
    <View style={styles.card}>
      {/* Avatar with outer terracotta ring and camera trigger */}
      <View style={styles.avatarWrap}>
        <View style={styles.avatarRing}>
          <View style={styles.avatarCircle}>
            {profile.avatarUrl ? (
              <Image
                source={{ uri: profile.avatarUrl }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <Text style={styles.avatarInitial}>
                {(isGuestName ? 'M' : firstName).slice(0, 1).toUpperCase()}
              </Text>
            )}
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.editPhotoBtn,
            pressed && { transform: [{ scale: 0.92 }] },
          ]}
          onPress={onPickAvatar}
          disabled={uploadingAvatar}
          accessibilityLabel="Cambiar foto de perfil"
          accessibilityRole="button"
        >
          {uploadingAvatar ? (
            <ActivityIndicator size="small" color={colors.surfacePure} />
          ) : (
            <Ionicons name="camera-outline" size={13} color={colors.surfacePure} />
          )}
        </Pressable>
      </View>

      <Text style={styles.userName} numberOfLines={1}>
        {displayName}
      </Text>
      <Text style={styles.userHandle} numberOfLines={1}>
        {handleLine}
      </Text>

      {/* Clean vibe tags */}
      <View style={styles.vibeTags}>
        {occupationBadge ? (
          <View style={[styles.vibeTag, styles.vibeTagAccent]}>
            <Text style={[styles.vibeTagText, styles.vibeTagTextAccent]}>
              {occupationBadge}
            </Text>
          </View>
        ) : null}
        <View style={styles.vibeTag}>
          <Text style={styles.vibeTagText}>
            {profile.archetype || 'Casual Chic'}
          </Text>
        </View>
      </View>

      {/* Minimal hairline 3-column metrics strip */}
      <View style={styles.statsStrip}>
        <View style={styles.statCol}>
          <Text style={styles.statNum}>{garmentCount}</Text>
          <Text style={styles.statLbl}>Prendas</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCol}>
          <Text style={styles.statNum}>{outfitCount}</Text>
          <Text style={styles.statLbl}>Outfits</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCol}>
          <Text style={styles.statNum}>{ootdDaysCount}</Text>
          <Text style={styles.statLbl}>Días OOTD</Text>
        </View>
      </View>

      {/* Primary actions */}
      <View style={styles.ctaRow}>
        <Pressable
          style={({ pressed }) => [
            styles.btnShare,
            pressed && { opacity: 0.88 },
          ]}
          onPress={onPressShare}
          accessibilityRole="button"
        >
          <Ionicons
            name="share-social-outline"
            size={15}
            color={colors.surfacePure}
          />
          <Text style={styles.btnShareText}>Compartir perfil</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnEdit,
            pressed && { opacity: 0.85 },
          ]}
          onPress={onPressEdit}
          accessibilityRole="button"
        >
          <Text style={styles.btnEditText}>Editar perfil</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.75)',
    borderRadius: 26,
    paddingTop: 22,
    paddingBottom: 18,
    paddingHorizontal: 18,
    alignItems: 'center',
    shadowColor: '#18181A',
    shadowOpacity: 0.04,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  avatarWrap: {
    position: 'relative',
    width: 88,
    height: 88,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1.5,
    borderColor: colors.accentPrimary,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3E5E1',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarInitial: {
    fontFamily: fonts.editorial,
    fontSize: 32,
    color: colors.textPrimary,
  },
  editPhotoBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.surfacePure,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontFamily: fonts.editorial,
    fontSize: 24,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  userHandle: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  vibeTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  vibeTag: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
  },
  vibeTagAccent: {
    backgroundColor: '#F3E5E1',
  },
  vibeTagText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textPrimary,
  },
  vibeTagTextAccent: {
    color: colors.accentPrimaryHover,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.55)',
    paddingVertical: 12,
    marginBottom: 16,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(216, 204, 188, 0.65)',
  },
  statNum: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: colors.textPrimary,
    lineHeight: 23,
  },
  statLbl: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  ctaRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
  },
  btnShare: {
    flex: 1.25,
    minHeight: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnShareText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.surfacePure,
  },
  btnEdit: {
    flex: 1,
    minHeight: 42,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.bgCanvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnEditText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
});
