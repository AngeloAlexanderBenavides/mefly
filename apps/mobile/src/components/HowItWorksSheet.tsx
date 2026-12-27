import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii } from '../theme/tokens';

const GUIDE_DISMISSED_KEY = 'me_fly_guide_dismissed_v1';

async function readDismissed(): Promise<boolean> {
  try {
    const val =
      Platform.OS === 'web'
        ? typeof window !== 'undefined'
          ? window.localStorage.getItem(GUIDE_DISMISSED_KEY)
          : null
        : await AsyncStorage.getItem(GUIDE_DISMISSED_KEY);
    return val === '1';
  } catch {
    return false;
  }
}

async function writeDismissed(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(GUIDE_DISMISSED_KEY, '1');
      }
    } else {
      await AsyncStorage.setItem(GUIDE_DISMISSED_KEY, '1');
    }
  } catch {
    // Non-blocking
  }
}

interface GettingStartedCardProps {
  hasRealGarments: boolean;
  hasLoggedLook: boolean;
  onPressUpload: () => void;
  onPressOpenGuide: () => void;
  onPressLooks: () => void;
}

export function GettingStartedCard({
  hasRealGarments,
  hasLoggedLook,
  onPressUpload,
  onPressOpenGuide,
  onPressLooks,
}: GettingStartedCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    readDismissed().then((val) => {
      if (active) {
        setDismissed(val);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const allDone = hasRealGarments && hasLoggedLook;
  if (!loaded || dismissed || allDone) return null;

  const handleDismiss = () => {
    setDismissed(true);
    void writeDismissed();
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle}>Empieza en 3 pasos</Text>
        <View style={styles.cardHeadRight}>
          <Pressable onPress={onPressOpenGuide} hitSlop={6}>
            <Text style={styles.guideLink}>Ver guía</Text>
          </Pressable>
          <Pressable
            style={styles.dismissBtn}
            onPress={handleDismiss}
            hitSlop={8}
            accessibilityLabel="Ocultar guía"
          >
            <Ionicons name="close" size={15} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      <Pressable style={styles.stepRow} onPress={onPressUpload}>
        <View style={[styles.stepDot, hasRealGarments && styles.stepDotDone]}>
          <Text style={[styles.stepNum, hasRealGarments && styles.stepNumDone]}>
            {hasRealGarments ? '✓' : '1'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.stepTitle, hasRealGarments && styles.stepTitleDone]}>
            Sube 1 foto tuya
          </Text>
          <Text style={styles.stepSub}>Sacamos toda tu ropa recortada en segundos</Text>
        </View>
        <Ionicons name="chevron-forward" size={15} color={colors.textSecondary} />
      </Pressable>

      <Pressable style={styles.stepRow} onPress={onPressOpenGuide}>
        <View style={[styles.stepDot, hasRealGarments && styles.stepDotDone]}>
          <Text style={[styles.stepNum, hasRealGarments && styles.stepNumDone]}>
            {hasRealGarments ? '✓' : '2'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.stepTitle, hasRealGarments && styles.stepTitleDone]}>
            Combina en tu Clóset
          </Text>
          <Text style={styles.stepSub}>
            Usa las flechas para cambiar prendas y 🔒 para fijar
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={15} color={colors.textSecondary} />
      </Pressable>

      <Pressable style={styles.stepRow} onPress={onPressLooks}>
        <View style={[styles.stepDot, hasLoggedLook && styles.stepDotDone]}>
          <Text style={[styles.stepNum, hasLoggedLook && styles.stepNumDone]}>
            {hasLoggedLook ? '✓' : '3'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.stepTitle, hasLoggedLook && styles.stepTitleDone]}>
            Registra o comparte tu look
          </Text>
          <Text style={styles.stepSub}>
            Toca «Usar hoy» para guardarlo en tu calendario
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={15} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

interface HowItWorksModalProps {
  visible: boolean;
  onClose: () => void;
  onGoUpload: () => void;
}

const GUIDE_SECTIONS = [
  {
    num: '1',
    icon: 'camera-outline' as const,
    title: '+ Subir foto (mágico)',
    body: 'Toma o sube 1 foto de cuerpo entero. Nuestra IA separa cada prenda sin fondo y la guarda en tu clóset privado. Tu foto original NO se guarda.',
  },
  {
    num: '2',
    icon: 'shirt-outline' as const,
    title: 'Clóset (Inicio)',
    body: 'Aquí combinas tus prendas como en un perchero real. Toca las flechas para cambiar arriba, abajo o zapatos, usa 🔒 para fijar una prenda y «Otra idea» para mezclar según el clima.',
  },
  {
    num: '3',
    icon: 'grid-outline' as const,
    title: 'Armario',
    body: 'Tu catálogo completo con filtros y buscador. Toca cualquier prenda para abrir su ficha: edita nombre, color, marca, temporada o márcala como «En lavandería».',
  },
  {
    num: '4',
    icon: 'calendar-outline' as const,
    title: 'Looks y Tarjetas',
    body: 'Lleva el calendario de lo que usas cada día y crea tarjetas estilo revista con tus prendas reales. Si quieres, también puedes agregar tu propia selfie en la portada.',
  },
];

export function HowItWorksModal({
  visible,
  onClose,
  onGoUpload,
}: HowItWorksModalProps) {
  const insets = useSafeAreaInsets();
  const webBackdropStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={[styles.backdrop, webBackdropStyle]}
          onPress={onClose}
          accessibilityLabel="Cerrar guía"
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(24, insets.bottom + 14) },
          ]}
        >
          <View style={styles.handle} />
          <Text style={styles.modalOverline}>GUÍA RÁPIDA</Text>
          <Text style={styles.modalTitle}>Cómo funciona me Fly</Text>
          <Text style={styles.modalSub}>
            Todo está pensado para que armes tu clóset real sin subir prenda por prenda.
          </Text>

          <ScrollView
            style={styles.modalList}
            showsVerticalScrollIndicator={false}
          >
            {GUIDE_SECTIONS.map((sec) => (
              <View key={sec.num} style={styles.guideItem}>
                <View style={styles.guideBadge}>
                  <Ionicons name={sec.icon} size={18} color={colors.accentPrimaryHover} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.guideItemTitle}>{sec.title}</Text>
                  <Text style={styles.guideItemBody}>{sec.body}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.modalActions}>
            <Pressable style={styles.modalSecondary} onPress={onGoUpload}>
              <Text style={styles.modalSecondaryText}>+ Subir mi foto</Text>
            </Pressable>
            <Pressable style={styles.modalPrimary} onPress={onClose}>
              <Text style={styles.modalPrimaryText}>¡Entendido!</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 14,
    marginTop: 4,
    marginBottom: 4,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: fonts.editorial,
    fontSize: 16.5,
    color: colors.textPrimary,
  },
  cardHeadRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  guideLink: {
    fontFamily: fonts.uiBold,
    fontSize: 11.5,
    color: colors.accentPrimaryHover,
  },
  dismissBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 3,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  stepNum: {
    fontFamily: fonts.uiBold,
    fontSize: 11,
    color: colors.accentPrimaryHover,
  },
  stepNumDone: {
    color: colors.surfacePure,
  },
  stepTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  stepTitleDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  stepSub: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.textSecondary,
  },

  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(24, 24, 26, 0.38)',
  },
  sheet: {
    maxHeight: '84%',
    backgroundColor: colors.bgCanvas,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: '#18181A',
    shadowOpacity: 0.16,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: -10 },
    elevation: 18,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.borderSubtle,
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalOverline: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.accentPrimaryHover,
  },
  modalTitle: {
    fontFamily: fonts.editorial,
    fontSize: 25,
    color: colors.textPrimary,
    marginTop: 2,
  },
  modalSub: {
    fontFamily: fonts.ui,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 14,
  },
  modalList: {
    maxHeight: 360,
  },
  guideItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    marginBottom: 10,
    borderRadius: 16,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  guideBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideItemTitle: {
    fontFamily: fonts.uiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  guideItemBody: {
    fontFamily: fonts.ui,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  modalSecondary: {
    flex: 1,
    borderRadius: radii.pill,
    paddingVertical: 13,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
    alignItems: 'center',
  },
  modalSecondaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  modalPrimary: {
    flex: 1.1,
    borderRadius: radii.pill,
    paddingVertical: 13,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
  },
  modalPrimaryText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.surfacePure,
  },
});
