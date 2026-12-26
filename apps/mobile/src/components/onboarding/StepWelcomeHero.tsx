import React from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ONBOARDING_HERO } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';

interface StepWelcomeHeroProps {
  totalSteps: number;
  onStart: () => void;
  onLogin: () => void;
}

export function StepWelcomeHero({
  totalSteps,
  onStart,
  onLogin,
}: StepWelcomeHeroProps) {
  return (
    <View style={styles.root}>
      <ImageBackground source={ONBOARDING_HERO} style={styles.bg} resizeMode="cover">
        <View style={styles.scrimTop} />
        <View style={styles.scrimBottom} />

        <SafeAreaView style={styles.safe}>
          <View style={styles.brandRow}>
            <View style={styles.brandPill}>
              <Text style={styles.brandWord}>me Fly</Text>
            </View>
            <Text style={styles.stepPill}>{`1 / ${totalSteps}`}</Text>
          </View>

          <View style={styles.bottom}>
            <Text style={styles.overline}>TU CLÓSET EDITORIAL</Text>
            <Text style={styles.title}>{'Tu armario,\nsin fricción.'}</Text>
            <Text style={styles.sub}>
              Cuéntanos tu estilo en 20 segundos y te armamos un clóset listo para cada mañana según tu ciudad y clima.
            </Text>

            <Pressable style={styles.cta} onPress={onStart}>
              <Text style={styles.ctaText}>Empezar</Text>
            </Pressable>

            <Pressable style={styles.secondary} onPress={onLogin}>
              <Text style={styles.secondaryText}>Ya tengo cuenta</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#2A2420' },
  bg: { flex: 1, width: '100%', height: '100%' },
  scrimTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(24, 24, 26, 0.22)',
  },
  scrimBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '58%',
    backgroundColor: 'rgba(20, 18, 16, 0.62)',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 24,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  brandWord: { color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 15, letterSpacing: 0.2 },
  stepPill: { color: 'rgba(255,255,255,0.88)', fontFamily: fonts.uiSemiBold, fontSize: 12 },
  bottom: { paddingBottom: 8 },
  overline: {
    color: 'rgba(255,255,255,0.82)',
    fontFamily: fonts.uiBold,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: '#FFFFFF',
    fontFamily: fonts.editorial,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  sub: {
    color: 'rgba(255,255,255,0.88)',
    fontFamily: fonts.ui,
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 12,
    marginBottom: 22,
  },
  cta: {
    backgroundColor: '#FAF8F5',
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: {
    color: colors.textPrimary,
    fontFamily: fonts.uiBold,
    fontSize: 15,
  },
  secondary: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#FFFFFF',
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    textDecorationLine: 'underline',
  },
});
