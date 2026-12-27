import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { webBackdropBlur } from '../../lib/platform';
import { colors, fonts, radii } from '../../theme/tokens';

export type MobileCaptureVariant = 'outfit' | 'single' | 'look';

interface MobileCaptureStudioProps {
  variant: MobileCaptureVariant;
  facingMode: 'environment' | 'user';
  onOpenCamera: () => void;
  onPickGallery: () => void;
  onSelectFacing: (facing: 'environment' | 'user') => void;
  showPrivacyNote?: boolean;
}

const COPY: Record<
  MobileCaptureVariant,
  { title: string; subtitle: string; cameraLabel: string }
> = {
  outfit: {
    title: 'Fotografía tu look',
    subtitle: 'Abre tu cámara con encuadre completo y buena luz.',
    cameraLabel: 'Abrir cámara',
  },
  single: {
    title: 'Fotografía tu prenda',
    subtitle: 'Coloca una sola prenda bien iluminada y sin sombras.',
    cameraLabel: 'Abrir cámara',
  },
  look: {
    title: 'Foto de portada',
    subtitle: 'Usa la cámara de tu teléfono para una portada nítida.',
    cameraLabel: 'Abrir cámara',
  },
};

export function MobileCaptureStudio({
  variant,
  facingMode,
  onOpenCamera,
  onPickGallery,
  onSelectFacing,
  showPrivacyNote = false,
}: MobileCaptureStudioProps) {
  const insets = useSafeAreaInsets();
  const webGlass = webBackdropBlur(14);
  const copy = COPY[variant];

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: Math.max(24, insets.bottom + 16) },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.illustrationWrap}>
          {variant === 'outfit' ? (
            <Svg width={96} height={152} viewBox="0 0 120 200" fill="none">
              <Circle
                cx={60}
                cy={24}
                r={14}
                stroke="#FAF8F5"
                strokeWidth={1.3}
                strokeOpacity={0.72}
                strokeDasharray="3 3"
              />
              <Path
                d="M32 52 C32 43 88 43 88 52 L96 116 L76 116 L74 188 L46 188 L44 116 L24 116 Z"
                stroke="#C98A7E"
                strokeWidth={1.4}
                strokeOpacity={0.9}
                strokeDasharray="4 4"
              />
            </Svg>
          ) : variant === 'single' ? (
            <Svg width={122} height={128} viewBox="0 0 130 140" fill="none">
              <Path
                d="M35 26 L52 18 C58 24 72 24 78 18 L95 26 L112 56 L94 66 L86 50 L86 124 L44 124 L44 50 L36 66 L18 56 Z"
                stroke="#C98A7E"
                strokeWidth={1.4}
                strokeOpacity={0.9}
                strokeDasharray="4 4"
              />
            </Svg>
          ) : (
            <Svg width={104} height={134} viewBox="0 0 112 144" fill="none">
              <Rect
                x={8}
                y={8}
                width={96}
                height={128}
                rx={16}
                stroke="#FAF8F5"
                strokeWidth={1.3}
                strokeOpacity={0.62}
                strokeDasharray="4 4"
              />
              <Circle
                cx={56}
                cy={52}
                r={15}
                stroke="#C98A7E"
                strokeWidth={1.4}
                strokeOpacity={0.9}
              />
              <Path
                d="M28 112 C32 88 80 88 84 112"
                stroke="#C98A7E"
                strokeWidth={1.4}
                strokeOpacity={0.9}
                strokeLinecap="round"
              />
            </Svg>
          )}
        </View>

        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>

        <View style={styles.lensSwitch}>
          <Pressable
            style={[
              styles.lensBtn,
              facingMode === 'environment' && styles.lensBtnActive,
            ]}
            onPress={() => onSelectFacing('environment')}
            accessibilityRole="button"
            accessibilityState={{ selected: facingMode === 'environment' }}
          >
            <Text
              style={[
                styles.lensText,
                facingMode === 'environment' && styles.lensTextActive,
              ]}
            >
              Trasera
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.lensBtn,
              facingMode === 'user' && styles.lensBtnActive,
            ]}
            onPress={() => onSelectFacing('user')}
            accessibilityRole="button"
            accessibilityState={{ selected: facingMode === 'user' }}
          >
            <Text
              style={[
                styles.lensText,
                facingMode === 'user' && styles.lensTextActive,
              ]}
            >
              Frontal
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={onOpenCamera}
          accessibilityRole="button"
          accessibilityLabel={copy.cameraLabel}
        >
          <Ionicons name="camera-outline" size={19} color="#18181A" />
          <Text style={styles.primaryText}>{copy.cameraLabel}</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.secondaryBtn,
            webGlass,
            pressed && styles.pressed,
          ]}
          onPress={onPickGallery}
          accessibilityRole="button"
          accessibilityLabel="Elegir de galería"
        >
          <Ionicons name="images-outline" size={18} color="#FAF8F5" />
          <Text style={styles.secondaryText}>Elegir de galería</Text>
        </Pressable>
      </View>

      {showPrivacyNote ? (
        <View style={styles.privacyRow}>
          <Ionicons
            name="lock-closed-outline"
            size={12}
            color="rgba(250, 248, 245, 0.6)"
          />
          <Text style={styles.privacyText}>
            Tu foto original no se guarda · solo tus recortes
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingTop: 18,
    gap: 20,
  },
  card: {
    backgroundColor: '#1C1C1F',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.12)',
    borderRadius: 26,
    paddingHorizontal: 22,
    paddingVertical: 28,
    alignItems: 'center',
  },
  illustrationWrap: {
    width: '100%',
    minHeight: 164,
    borderRadius: 20,
    backgroundColor: 'rgba(250, 248, 245, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 27,
    lineHeight: 33,
    color: '#FAF8F5',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    lineHeight: 20,
    color: 'rgba(250, 248, 245, 0.72)',
    textAlign: 'center',
    maxWidth: 260,
    marginBottom: 20,
  },
  lensSwitch: {
    flexDirection: 'row',
    backgroundColor: 'rgba(18, 18, 20, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.14)',
    borderRadius: radii.pill,
    padding: 4,
    gap: 4,
  },
  lensBtn: {
    minWidth: 92,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lensBtnActive: {
    backgroundColor: colors.accentPrimary,
  },
  lensText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: 'rgba(250, 248, 245, 0.72)',
  },
  lensTextActive: {
    color: '#FFFFFF',
  },
  actions: {
    gap: 11,
  },
  primaryBtn: {
    width: '100%',
    minHeight: 54,
    borderRadius: radii.pill,
    backgroundColor: '#FAF8F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  primaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 15,
    color: '#18181A',
  },
  secondaryBtn: {
    width: '100%',
    minHeight: 50,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(28, 28, 31, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(250, 248, 245, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  secondaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14,
    color: '#FAF8F5',
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 2,
  },
  privacyText: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: 'rgba(250, 248, 245, 0.6)',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
});
