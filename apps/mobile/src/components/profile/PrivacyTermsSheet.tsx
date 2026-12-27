import React from 'react';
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

interface PrivacyTermsSheetProps {
  visible: boolean;
  onClose: () => void;
}

const PILLARS: ReadonlyArray<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
}> = [
  {
    icon: 'shield-checkmark-outline',
    title: 'Tu foto original nunca se guarda',
    body: 'Cuando subes un look para extraer tu ropa, solo conservamos los recortes individuales sin fondo. La foto original se descarta tras el proceso.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Almacenamiento privado por cuenta',
    body: 'Tu foto de perfil y tus prendas recortadas se guardan en un espacio privado vinculado únicamente a tu cuenta para que puedas acceder desde cualquier dispositivo.',
  },
  {
    icon: 'eye-outline',
    title: 'Control total sobre tu visibilidad',
    body: 'Puedes activar o desactivar tu perfil público en cualquier momento desde Configuración y eliminar prendas cuando quieras.',
  },
];

export function PrivacyTermsSheet({
  visible,
  onClose,
}: PrivacyTermsSheetProps) {
  const insets = useSafeAreaInsets();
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
            <Text style={styles.title}>Privacidad y datos</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={16} color={colors.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.list}>
            {PILLARS.map((item) => (
              <View key={item.title} style={styles.item}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={colors.accentPrimaryHover}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemBody}>{item.body}</Text>
                </View>
              </View>
            ))}
          </View>

          <Pressable style={styles.cta} onPress={onClose}>
            <Text style={styles.ctaText}>Entendido</Text>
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
  list: {
    gap: 10,
    marginBottom: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.72)',
    borderRadius: 16,
    padding: 13,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3E5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  itemBody: {
    fontFamily: fonts.ui,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  cta: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14,
    color: colors.surfacePure,
  },
});
