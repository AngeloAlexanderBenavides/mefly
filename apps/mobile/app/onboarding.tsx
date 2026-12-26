import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  ImageSourcePropType,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../src/context/AppContext';
import { AVATAR_LOOKS, ONBOARDING_HERO } from '../src/lib/fashionAssets';
import { ARCHETYPE_OPTIONS, CITY_PRESETS } from '../src/lib/starterCloset';
import { colors, fonts, radii } from '../src/theme/tokens';
import { CityPreset } from '../src/types/models';

const PRELOAD_STYLE_KEYS = ['Casual Chic', 'Oficina', 'Minimalista', 'Noche'] as const;

function resolveAssetUri(asset: ImageSourcePropType): string | undefined {
  if (typeof asset === 'string') return asset;
  if (
    asset &&
    typeof asset === 'object' &&
    'uri' in asset &&
    typeof (asset as { uri?: unknown }).uri === 'string'
  ) {
    return (asset as { uri: string }).uri;
  }
  return Image.resolveAssetSource?.(asset)?.uri;
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { profile, completeOnboarding, updateCity } = useApp();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [selectedStyle, setSelectedStyle] = useState(profile?.archetype || 'Casual Chic');
  const [selectedCity, setSelectedCity] = useState<CityPreset>(profile?.city || CITY_PRESETS[0]);

  // Preload Step 2 & 3 avatar cards while the user is reading Step 1
  useEffect(() => {
    PRELOAD_STYLE_KEYS.forEach((key) => {
      const uri = resolveAssetUri(AVATAR_LOOKS[key]);
      if (!uri) return;
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') {
          const img = new window.Image();
          img.src = uri;
        }
      } else {
        Image.prefetch(uri).catch(() => {});
      }
    });
  }, []);

  const handleFinish = async () => {
    await updateCity(selectedCity);
    await completeOnboarding(selectedStyle);
    router.replace('/(tabs)');
  };

  /* ---------------- STEP 1: Full-Bleed Editorial Welcome ---------------- */
  if (step === 0) {
    return (
      <View style={styles.heroRoot}>
        <ImageBackground source={ONBOARDING_HERO} style={styles.heroBg} resizeMode="cover">
          <View style={styles.scrimTop} />
          <View style={styles.scrimBottom} />

          <SafeAreaView style={styles.heroSafe}>
            <View style={styles.brandRow}>
              <View style={styles.brandPill}>
                <Text style={styles.brandWord}>me Fly</Text>
              </View>
              <Text style={styles.stepPill}>1 / 3</Text>
            </View>

            <View style={styles.heroBottom}>
              <Text style={styles.heroOverline}>TU CLÓSET EDITORIAL</Text>
              <Text style={styles.heroTitle}>Tu armario,{'\n'}sin fricción.</Text>
              <Text style={styles.heroSub}>
                Elige tu estilo en un toque, desliza outfits reales sobre tu avatar y viste mejor cada mañana según el clima.
              </Text>

              <Pressable style={styles.heroCta} onPress={() => setStep(1)}>
                <Text style={styles.heroCtaText}>Empezar</Text>
              </Pressable>

              <Pressable style={styles.heroSecondary} onPress={() => router.push('/auth')}>
                <Text style={styles.heroSecondaryText}>Ya tengo cuenta</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </ImageBackground>
      </View>
    );
  }

  /* ---------------- STEP 2: Visual Archetype Picker ---------------- */
  if (step === 1) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.topNav}>
            <Pressable style={styles.backBtn} onPress={() => setStep(0)}>
              <Text style={styles.backText}>‹</Text>
            </Pressable>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: '66%' }]} />
            </View>
            <Text style={styles.stepText}>2/3</Text>
          </View>

          <Text style={styles.overline}>SIN MEDIDAS NI FOTOS OBLIGATORIAS</Text>
          <Text style={styles.title}>¿Qué vibra se parece más a ti?</Text>
          <Text style={styles.subtitle}>
            Cargamos un Armario Semilla para que pruebes el avatar en segundos. Luego reemplazas básicos por tu ropa real.
          </Text>

          <View style={styles.archGrid}>
            {ARCHETYPE_OPTIONS.map((opt) => {
              const active = selectedStyle === opt.name;
              return (
                <Pressable
                  key={opt.name}
                  style={[styles.archCard, active && styles.archCardActive]}
                  onPress={() => setSelectedStyle(opt.name)}
                >
                  <View style={styles.archImgWrap}>
                    <Image source={AVATAR_LOOKS[opt.name]} style={styles.archImg} resizeMode="cover" />
                    {active && (
                      <View style={styles.checkBadge}>
                        <Text style={styles.checkText}>✓</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.archMeta}>
                    <Text style={styles.archTitle}>{opt.name}</Text>
                    <Text style={styles.archSub} numberOfLines={1}>{opt.subtitle}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Pressable style={styles.ctaBtn} onPress={() => setStep(2)}>
            <Text style={styles.ctaText}>Continuar con {selectedStyle} →</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  /* ---------------- STEP 3: City & Live Weather Setup ---------------- */
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topNav}>
          <Pressable style={styles.backBtn} onPress={() => setStep(1)}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '100%' }]} />
          </View>
          <Text style={styles.stepText}>3/3</Text>
        </View>

        <Text style={styles.overline}>CLIMA EN TIEMPO REAL</Text>
        <Text style={styles.title}>¿Desde qué ciudad te vistes?</Text>
        <Text style={styles.subtitle}>
          Ajustamos tu recomendación diaria al clima real para que no te falte capa ni te sobre abrigo.
        </Text>

        <View style={styles.cityPreviewCard}>
          <Image source={AVATAR_LOOKS[selectedStyle]} style={styles.cityPreviewImg} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={styles.cityPreviewOverline}>TU ESTILO INICIAL</Text>
            <Text style={styles.cityPreviewTitle}>{selectedStyle}</Text>
            <Text style={styles.cityPreviewSub}>Ciudad: {selectedCity.name} · 10 prendas listas</Text>
          </View>
        </View>

        <View style={styles.cityGrid}>
          {CITY_PRESETS.map((city) => {
            const active = selectedCity.name === city.name;
            return (
              <Pressable
                key={city.name}
                style={[styles.cityPill, active && styles.cityPillActive]}
                onPress={() => setSelectedCity(city)}
              >
                <Text style={[styles.cityPillText, active && styles.cityPillTextActive]}>{city.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.ctaBtn} onPress={handleFinish}>
          <Text style={styles.ctaText}>Ver mi look de hoy →</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  heroRoot: { flex: 1, backgroundColor: '#2A2420' },
  heroBg: { flex: 1, width: '100%', height: '100%' },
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
  heroSafe: {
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
  heroBottom: { paddingBottom: 8 },
  heroOverline: {
    color: 'rgba(255,255,255,0.82)',
    fontFamily: fonts.uiBold,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 8,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.editorial,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.88)',
    fontFamily: fonts.ui,
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 12,
    marginBottom: 22,
  },
  heroCta: {
    backgroundColor: '#FAF8F5',
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
  },
  heroCtaText: {
    color: colors.textPrimary,
    fontFamily: fonts.uiBold,
    fontSize: 15,
  },
  heroSecondary: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  heroSecondaryText: {
    color: '#FFFFFF',
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    textDecorationLine: 'underline',
  },

  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { padding: 20, paddingBottom: 36 },
  topNav: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { fontSize: 22, color: colors.textPrimary, marginTop: -2 },
  progressTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.bgSurface, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.accentPrimary, borderRadius: 2 },
  stepText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },

  overline: { fontSize: 10.5, fontFamily: fonts.uiBold, letterSpacing: 1.5, color: colors.accentPrimaryHover },
  title: { fontFamily: fonts.editorial, fontSize: 28, color: colors.textPrimary, marginTop: 6, lineHeight: 33 },
  subtitle: { fontFamily: fonts.ui, fontSize: 13.5, color: colors.textSecondary, marginTop: 6, lineHeight: 20 },

  archGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
  },
  archCard: {
    width: '48.4%',
    backgroundColor: colors.surfacePure,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  archCardActive: {
    borderColor: colors.accentPrimary,
  },
  archImgWrap: {
    height: 210,
    backgroundColor: '#F4EEE6',
    position: 'relative',
  },
  archImg: {
    width: '100%',
    height: '100%',
  },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: '#FFFFFF', fontFamily: fonts.uiBold, fontSize: 13 },
  archMeta: { padding: 10 },
  archTitle: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.textPrimary },
  archSub: { fontFamily: fonts.ui, fontSize: 11, color: colors.textSecondary, marginTop: 1 },

  cityPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#F4EEE6',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 12,
    marginTop: 22,
  },
  cityPreviewImg: { width: 76, height: 102, borderRadius: 14 },
  cityPreviewOverline: { fontFamily: fonts.uiBold, fontSize: 10, letterSpacing: 1.2, color: colors.accentPrimaryHover },
  cityPreviewTitle: { fontFamily: fonts.editorial, fontSize: 22, color: colors.textPrimary, marginTop: 2 },
  cityPreviewSub: { fontFamily: fonts.uiMedium, fontSize: 12, color: colors.textSecondary, marginTop: 3 },

  cityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 20 },
  cityPill: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
  },
  cityPillActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  cityPillText: { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: colors.textPrimary },
  cityPillTextActive: { color: colors.textInverse },

  ctaBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  ctaText: { fontFamily: fonts.uiSemiBold, fontSize: 14.5, color: colors.textInverse },
});
