import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii } from '../../theme/tokens';
import { MagazineCard } from '../magazine/MagazineCard';
import { MagazineTemplatePicker } from '../magazine/MagazineTemplatePicker';
import type { MagazineLookData, MagazineTemplate } from '../magazine/magazineTypes';

interface ShareMagazineModalProps {
  visible: boolean;
  look: MagazineLookData | null;
  template: MagazineTemplate;
  onSelectTemplate: (tpl: MagazineTemplate) => void;
  photoUri?: string | null;
  onPickPhoto: () => void;
  onResetPhoto: () => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function ShareMagazineModal({
  visible,
  look,
  template,
  onSelectTemplate,
  photoUri,
  onPickPhoto,
  onResetPhoto,
  onClose,
  onNotify,
}: ShareMagazineModalProps) {
  const insets = useSafeAreaInsets();

  const webBlur =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        } as unknown as ViewStyle)
      : undefined;

  if (!visible || !look) return null;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Mi look en revista me Fly: ${look.title} (${look.styleLabel}) · ${look.items.length} prendas · ${look.tempC}°C en ${look.cityName}`,
      });
    } catch {
      onNotify('Listo para compartir en Instagram Stories ✨');
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable style={[styles.backdrop, webBlur]} onPress={onClose} />

        <View style={[styles.sheet, { paddingBottom: Math.max(20, insets.bottom + 12) }]}>
          <View style={styles.handle} />

          <View style={styles.head}>
            <Text style={styles.title}>Tu Share Card</Text>
            <Pressable style={styles.closeBtn} onPress={onClose} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={16} color={colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            <MagazineTemplatePicker
              template={template}
              onSelectTemplate={onSelectTemplate}
              hasCustomPhoto={Boolean(photoUri)}
              onPickPhoto={onPickPhoto}
              onResetPhoto={onResetPhoto}
            />

            <MagazineCard
              template={template}
              look={look}
              photoUri={photoUri}
              maxWidth={290}
            />
          </ScrollView>

          <View style={styles.ctaRow}>
            <Pressable
              style={({ pressed }) => [styles.btnOutline, pressed && styles.pressed]}
              onPress={() => onNotify('Portada lista en formato 9:16 ✓')}
            >
              <Text style={styles.btnOutlineText}>Guardar Imagen</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.btnPrimary, pressed && styles.pressed]}
              onPress={handleShare}
            >
              <Text style={styles.btnPrimaryText}>Compartir en Stories ↗</Text>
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
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.45)',
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.bgCanvas,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: 12,
    paddingHorizontal: 18,
    shadowColor: '#18181A',
    shadowOpacity: 0.2,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: -14 },
    elevation: 20,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 22,
    color: colors.textPrimary,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 12,
    paddingBottom: 12,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 8,
  },
  btnOutline: {
    flex: 0.9,
    borderRadius: radii.pill,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOutlineText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  btnPrimary: {
    flex: 1.2,
    borderRadius: radii.pill,
    paddingVertical: 13,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C98A7E',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  btnPrimaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.surfacePure,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});
