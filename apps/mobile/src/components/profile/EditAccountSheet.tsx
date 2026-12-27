import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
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
  onUpdateEmail: (newEmail: string) => Promise<{ error?: string }>;
  onGoSignIn: () => void;
}

export function EditAccountSheet({
  visible,
  profile,
  onClose,
  onPickAvatar,
  onSaveNames,
  onUpdateEmail,
  onGoSignIn,
}: EditAccountSheetProps) {
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState(profile.firstName || '');
  const [lastName, setLastName] = useState(profile.lastName || '');
  const [email, setEmail] = useState(profile.email || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const rawFirst = (profile.firstName || '').trim();
    setFirstName(rawFirst.toLowerCase() === 'invitada' ? '' : rawFirst);
    setLastName((profile.lastName || '').trim());
    setEmail((profile.email || '').trim());
    setErrorMsg(null);
  }, [visible, profile.firstName, profile.lastName, profile.email]);

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        } as unknown as ViewStyle)
      : undefined;

  const handleSave = async () => {
    if (!firstName.trim()) {
      setErrorMsg('Escribe tu nombre.');
      return;
    }
    setErrorMsg(null);
    setSaving(true);
    try {
      await onSaveNames(firstName.trim(), lastName.trim());

      if (!profile.isGuest) {
        const nextEmail = email.trim().toLowerCase();
        const prevEmail = (profile.email || '').trim().toLowerCase();
        if (nextEmail !== prevEmail) {
          const res = await onUpdateEmail(nextEmail);
          if (res.error) {
            setErrorMsg(res.error);
            return;
          }
        }
      }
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

          <ScrollView
            style={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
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

            {!profile.isGuest ? (
              <View style={styles.emailSection}>
                <Text style={styles.label}>CORREO ELECTRÓNICO</Text>
                <TextInput
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="tu@correo.com"
                  placeholderTextColor="#9A938C"
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Text style={styles.emailHint}>
                  Si cambias tu correo, te enviaremos un enlace de confirmación para proteger tu cuenta.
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
                    Inicia sesión para conservar tus prendas, tu foto y activar tu enlace público.
                  </Text>
                </View>
                <Text style={styles.syncAction}>Entrar ›</Text>
              </Pressable>
            )}

            {errorMsg ? (
              <Text style={styles.errorText}>{errorMsg}</Text>
            ) : null}
          </ScrollView>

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
    maxHeight: '88%',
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
    maxHeight: 420,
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
  emailSection: {
    marginBottom: 4,
  },
  emailHint: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textSecondary,
    marginTop: -6,
    marginBottom: 12,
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
  errorText: {
    fontFamily: fonts.uiMedium,
    fontSize: 12,
    color: colors.error,
    marginBottom: 10,
  },
  saveBtn: {
    marginTop: 6,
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
