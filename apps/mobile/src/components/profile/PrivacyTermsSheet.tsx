import React, { useState } from 'react';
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
import {
  LEGAL_LAST_UPDATED,
  PRIVACY_SECTIONS,
  TERMS_SECTIONS,
} from '../../lib/legalContent';
import { colors, fonts, radii } from '../../theme/tokens';

type LegalTab = 'terms' | 'privacy';

interface PrivacyTermsSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function PrivacyTermsSheet({
  visible,
  onClose,
}: PrivacyTermsSheetProps) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<LegalTab>('terms');

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
        } as unknown as ViewStyle)
      : undefined;

  const clauses = tab === 'terms' ? TERMS_SECTIONS : PRIVACY_SECTIONS;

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
            { paddingBottom: Math.max(20, insets.bottom + 12) },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.overline}>DOCUMENTO LEGAL</Text>
              <Text style={styles.title}>Términos y privacidad</Text>
            </View>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={16} color={colors.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.segmented} accessibilityRole="tablist">
            <Pressable
              style={[styles.segBtn, tab === 'terms' && styles.segBtnActive]}
              onPress={() => setTab('terms')}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === 'terms' }}
            >
              <Text
                style={[
                  styles.segText,
                  tab === 'terms' && styles.segTextActive,
                ]}
              >
                Términos y Condiciones
              </Text>
            </Pressable>

            <Pressable
              style={[styles.segBtn, tab === 'privacy' && styles.segBtnActive]}
              onPress={() => setTab('privacy')}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === 'privacy' }}
            >
              <Text
                style={[
                  styles.segText,
                  tab === 'privacy' && styles.segTextActive,
                ]}
              >
                Política de Privacidad
              </Text>
            </Pressable>
          </View>

          <Text style={styles.updatedText}>
            {`Última actualización: ${LEGAL_LAST_UPDATED} · ${clauses.length} cláusulas`}
          </Text>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator
          >
            {clauses.map((clause) => (
              <View key={`${tab}-${clause.num}`} style={styles.clauseCard}>
                <Text style={styles.clauseTitle}>
                  {`${clause.num}. ${clause.title}`}
                </Text>
                {clause.paragraphs.map((p, idx) => (
                  <Text key={`${clause.num}-${idx}`} style={styles.clauseBody}>
                    {p}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>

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
    backgroundColor: 'rgba(24, 24, 26, 0.45)',
  },
  sheet: {
    height: '90%',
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
    marginBottom: 12,
    gap: 10,
  },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 1.5,
    color: colors.accentPrimaryHover,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 23,
    color: colors.textPrimary,
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.bgSurface,
    borderRadius: radii.pill,
    padding: 4,
    marginBottom: 8,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: colors.surfacePure,
    shadowColor: '#18181A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  segTextActive: {
    color: colors.textPrimary,
  },
  updatedText: {
    fontFamily: fonts.uiMedium,
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 16,
  },
  clauseCard: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.72)',
    borderRadius: 16,
    padding: 14,
    gap: 7,
  },
  clauseTitle: {
    fontFamily: fonts.editorial,
    fontSize: 16.5,
    color: colors.textPrimary,
    lineHeight: 21,
  },
  clauseBody: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  cta: {
    marginTop: 12,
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
