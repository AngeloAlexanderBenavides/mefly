import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { webBackdropBlur } from '../../lib/platform';
import { colors, fonts, radii } from '../../theme/tokens';

interface CameraPermissionOverlayProps {
  topInset: number;
  permissionDenied: boolean;
  onClose: () => void;
  onRequestCamera: () => void;
  onPickGallery: () => void;
}

export function CameraPermissionOverlay({
  topInset,
  permissionDenied,
  onClose,
  onRequestCamera,
  onPickGallery,
}: CameraPermissionOverlayProps) {
  const webGlass = webBackdropBlur(14);

  return (
    <View style={[styles.permOverlay, webGlass]}>
      <Pressable
        style={[styles.permCloseBtn, { top: Math.max(16, topInset + 10) }]}
        onPress={onClose}
        accessibilityLabel="Cerrar"
      >
        <Ionicons name="close" size={20} color="#FAF8F5" />
      </Pressable>

      <View style={styles.permIconCircle}>
        <Ionicons name="camera-outline" size={28} color={colors.accentPrimary} />
      </View>
      <Text style={styles.permTitle}>Activa tu cámara</Text>
      <Text style={styles.permDesc}>
        {permissionDenied
          ? 'El navegador bloqueó el acceso. Puedes habilitarla en los ajustes del sitio o elegir una foto de tu galería.'
          : 'Apunta a tu outfit frente al espejo o a una prenda para sumarla directo a tu clóset.'}
      </Text>

      <Pressable
        style={({ pressed }) => [styles.btnAllow, pressed && { opacity: 0.88 }]}
        onPress={onRequestCamera}
      >
        <Text style={styles.btnAllowText}>Permitir cámara</Text>
      </Pressable>

      <Pressable style={styles.btnPermAlt} onPress={onPickGallery}>
        <Text style={styles.btnPermAltText}>O elegir de mi galería</Text>
      </Pressable>

      <View style={styles.permPrivacyRow}>
        <Ionicons name="lock-closed-outline" size={12} color="rgba(250,248,245,0.65)" />
        <Text style={styles.permPrivacyText}>
          Tu foto original no se guarda · solo tus recortes
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  permOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 25,
    backgroundColor: 'rgba(18, 18, 20, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  permCloseBtn: {
    position: 'absolute',
    right: 18,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(250, 248, 245, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(201, 138, 126, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(201, 138, 126, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  permTitle: {
    fontFamily: fonts.editorial,
    fontSize: 26,
    color: '#FAF8F5',
    marginBottom: 8,
    textAlign: 'center',
  },
  permDesc: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    lineHeight: 20,
    color: 'rgba(250, 248, 245, 0.78)',
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 24,
  },
  btnAllow: {
    minHeight: 50,
    paddingHorizontal: 28,
    borderRadius: radii.pill,
    backgroundColor: '#FAF8F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  btnAllowText: { fontFamily: fonts.uiSemiBold, fontSize: 14.5, color: '#18181A' },
  btnPermAlt: { paddingVertical: 10, paddingHorizontal: 14 },
  btnPermAltText: {
    fontFamily: fonts.uiMedium,
    fontSize: 13,
    color: 'rgba(250, 248, 245, 0.8)',
    textDecorationLine: 'underline',
  },
  permPrivacyRow: {
    position: 'absolute',
    bottom: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  permPrivacyText: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: 'rgba(250, 248, 245, 0.65)',
  },
});
