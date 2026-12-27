import React, { useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatlayCollage } from '../FlatlayCollage';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Garment, Outfit, Profile } from '../../types/models';

interface ProfileShareModalProps {
  visible: boolean;
  profile: Profile;
  featuredOutfit?: Outfit | null;
  garments: Garment[];
  garmentCount: number;
  outfitCount: number;
  onClose: () => void;
  onOpenStoryStudio: () => void;
  onNotify: (msg: string) => void;
}

export function ProfileShareModal({
  visible,
  profile,
  featuredOutfit,
  garments,
  garmentCount,
  outfitCount,
  onClose,
  onOpenStoryStudio,
  onNotify,
}: ProfileShareModalProps) {
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);

  const firstName =
    (profile.firstName || profile.displayName || '').trim().split(/\s+/)[0] ||
    'Invitada';
  const isGuestName = firstName.toLowerCase() === 'invitada';
  const displayName = isGuestName
    ? 'Mi estilo'
    : (profile.firstName || profile.displayName).trim();

  const slug = !isGuestName
    ? firstName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 18)
    : 'mefly';

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        } as unknown as ViewStyle)
      : undefined;

  const webCardGradient =
    Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(155deg, #232120 0%, #3A322C 100%)',
        } as unknown as ViewStyle)
      : undefined;

  const handleCopyLink = async () => {
    const shareText = `Mira mi perfil de estilo en me Fly (${profile.archetype} · ${garmentCount} prendas): https://mefly-two.vercel.app`;
    try {
      if (
        Platform.OS === 'web' &&
        typeof navigator !== 'undefined' &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(shareText);
      } else {
        await Share.share({ message: shareText });
      }
      setCopied(true);
      onNotify('Enlace copiado');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('Listo para compartir');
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
            { paddingBottom: Math.max(20, insets.bottom + 14) },
          ]}
        >
          <View style={styles.head}>
            <Text style={styles.title}>Comparte tu estilo</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={18} color={colors.textPrimary} />
            </Pressable>
          </View>

          <View style={[styles.editorialCard, webCardGradient]}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.cardOverline}>ME FLY · PERFIL</Text>
              <Text style={styles.cardName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.cardMeta} numberOfLines={1}>
                {`@${slug}.estilo · ${profile.city.name}`}
              </Text>
              <Text style={styles.cardStats}>
                {`${garmentCount} prendas · ${outfitCount} outfits`}
              </Text>
            </View>

            <View style={styles.previewBox}>
              {featuredOutfit && featuredOutfit.itemIds.length > 0 ? (
                <FlatlayCollage
                  itemIds={featuredOutfit.itemIds.slice(0, 3)}
                  garments={garments}
                  size={74}
                />
              ) : profile.avatarUrl ? (
                <Image
                  source={{ uri: profile.avatarUrl }}
                  style={styles.avatarFallback}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.initialFallback}>
                  {displayName.slice(0, 1).toUpperCase()}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [
                styles.btnSecondary,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => void handleCopyLink()}
            >
              <Text style={styles.btnSecondaryText}>
                {copied ? '¡Enlace copiado!' : 'Copiar enlace'}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.btnPrimary,
                pressed && { opacity: 0.88 },
              ]}
              onPress={onOpenStoryStudio}
            >
              <Text style={styles.btnPrimaryText}>Compartir tarjeta</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.52)',
  },
  sheet: {
    backgroundColor: colors.bgCanvas,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 22,
    color: colors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorialCard: {
    backgroundColor: '#232120',
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardOverline: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.accentPrimary,
    marginBottom: 4,
  },
  cardName: {
    fontFamily: fonts.editorial,
    fontSize: 22,
    color: colors.bgCanvas,
    marginBottom: 2,
  },
  cardMeta: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: 'rgba(250, 248, 245, 0.78)',
  },
  cardStats: {
    fontFamily: fonts.uiMedium,
    fontSize: 11,
    color: 'rgba(250, 248, 245, 0.65)',
    marginTop: 10,
  },
  previewBox: {
    width: 78,
    height: 92,
    borderRadius: 14,
    backgroundColor: '#FAF8F5',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
  },
  initialFallback: {
    fontFamily: fonts.editorial,
    fontSize: 28,
    color: colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  btnSecondary: {
    flex: 1,
    minHeight: 46,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  btnPrimary: {
    flex: 1,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.surfacePure,
  },
});
