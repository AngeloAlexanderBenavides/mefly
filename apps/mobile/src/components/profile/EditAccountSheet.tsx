import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii } from '../../theme/tokens';
import type { Profile } from '../../types/models';

interface EditAccountSheetProps {
  visible: boolean;
  profile: Profile;
  onClose: () => void;
  onPickAvatar: () => void;
  onSaveNames: (firstName: string, lastName: string) => Promise<void>;
  onGoSignIn: () => void;
}

export function EditAccountSheet({
  visible,
  profile,
  onClose,
  onPickAvatar,
  onSaveNames,
  onGoSignIn,
}: EditAccountSheetProps) {
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState(profile.firstName || '');
  const [lastName, setLastName] = useState(profile.lastName || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const rawFirst = (profile.firstName || '').trim();
    setFirstName(rawFirst.toLowerCase() === 'invitada' ? '' : rawFirst);
    setLastName((profile.lastName || '').trim());
  }, [visible, profile.firstName, profile.lastName]);

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        } as unknown as ViewStyle)
      : undefined;

  const handleSave = async () => {
    if (!firstName.trim()) return;
    setSaving(true);
    try {
      await onSaveNames(firstName.trim(), lastName.trim());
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
            <Text style={styles.title}>Cuenta y perfil</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={16} color={colors.textPrimary} />
            </Pressable>
          </View>

          <Pressable style={styles.photoRow} onPress={onPickAvatar}>
            <View style={styles.photoIcon}>
              <Ionicons name="camera-outline" size={18} color={colors.accentPrimaryHover} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.photoTitle}>Foto de perfil</Text>
              <Text style={styles.photoSub}>
                Se sincroniza en todos tus dispositivos al iniciar sesión
              </Text>
            </View>
            <Text style={styles.photoLink}>Cambiar ›</Text>
          </Pressable>

          <Text style={styles.label}>NOMBRE</Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Tu nombre"
            placeholderTextColor="#9A938C"
            style={styles.input}
            autoCapitalize="words"
          />

          <Text style={styles.label}>APELLIDO</Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            placeholder="Opcional"
            placeholderTextColor="#9A938C"
            style={styles.input}
            autoCapitalize="words"
          />

          {!profile.isGuest && profile.email ? (
            <View style={styles.emailBox}>
              <Ionicons name="mail-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.emailText} numberOfLines={1}>
                {profile.email}
              </Text>
            </View>
          ) : (
            <Pressable
              style={styles.syncCard}
              onPress={() => {
                onClose();
                onGoSignIn();
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.syncTitle}>Guarda tu clóset en la nube</Text>
                <Text style={styles.syncSub}>
                  Inicia sesión para conservar tus prendas y tu foto en cualquier dispositivo.
                </Text>
              </View>
              <Text style={styles.syncAction}>Entrar ›</Text>
            </Pressable>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              (!firstName.trim() || saving) && styles.saveBtnDisabled,
              pressed && { opacity: 0.86 },
            ]}
            disabled={!firstName.trim() || saving}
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
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  photoIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3E5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  photoSub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  photoLink: {
    fontFamily: fonts.uiBold,
    fontSize: 12,
    color: colors.accentPrimaryHover,
  },
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    height: 46,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: fonts.ui,
    fontSize: 14.5,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  emailBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bgSurface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  emailText: {
    fontFamily: fonts.uiMedium,
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  syncCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F3E5E1',
    borderWidth: 1,
    borderColor: 'rgba(201, 138, 126, 0.55)',
    borderRadius: 16,
    padding: 13,
    marginBottom: 14,
  },
  syncTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  syncSub: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
    marginTop: 1,
  },
  syncAction: {
    fontFamily: fonts.uiBold,
    fontSize: 12.5,
    color: colors.accentPrimaryHover,
  },
  saveBtn: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14,
    color: colors.surfacePure,
  },
});
