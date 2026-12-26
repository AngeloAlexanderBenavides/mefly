import React, { useEffect, useState } from 'react';
import { Image, ImageSourcePropType, Platform, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingProgressBar } from '../src/components/onboarding/OnboardingProgressBar';
import { StepAcquisition } from '../src/components/onboarding/StepAcquisition';
import { StepLocationPicker } from '../src/components/onboarding/StepLocationPicker';
import { StepRoutineContext } from '../src/components/onboarding/StepRoutineContext';
import { StepStylePicker } from '../src/components/onboarding/StepStylePicker';
import { StepWelcomeHero } from '../src/components/onboarding/StepWelcomeHero';
import { useApp } from '../src/context/AppContext';
import { trackEvent } from '../src/lib/analytics';
import { AVATAR_LOOKS } from '../src/lib/fashionAssets';
import { CITY_PRESETS } from '../src/lib/starterCloset';
import { colors } from '../src/theme/tokens';
import type { CityPreset } from '../src/types/models';

const TOTAL_STEPS = 5;
const STEP_NAMES = ['welcome', 'style', 'location', 'routine', 'acquisition'] as const;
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

  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [selectedStyle, setSelectedStyle] = useState(profile?.archetype || 'Casual Chic');
  const [selectedCountry, setSelectedCountry] = useState(profile?.country || 'Ecuador');
  const [selectedCity, setSelectedCity] = useState<CityPreset>(profile?.city || CITY_PRESETS[0]);
  const [occupation, setOccupation] = useState(profile?.occupation || 'Oficina / Profesional');
  const [dressCode, setDressCode] = useState(profile?.dressCode || 'Smart Casual');
  const [contextTags, setContextTags] = useState<string[]>(profile?.contextTags || []);
  const [referralSource, setReferralSource] = useState(profile?.referralSource || '');

  // Preload Step 2/3 avatar WebPs while reading Step 1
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

  // Track every onboarding step viewed for drop-off funnel analysis
  useEffect(() => {
    void trackEvent(
      'onboarding_step_viewed',
      { step: step + 1, step_name: STEP_NAMES[step] },
      profile?.id
    );
  }, [step, profile?.id]);

  const handleSelectCountry = (countryName: string, defaultCityName: string) => {
    setSelectedCountry(countryName);
    const matched = CITY_PRESETS.find((c) => c.name === defaultCityName);
    if (matched) setSelectedCity(matched);
  };

  const handleToggleContextTag = (tag: string) => {
    setContextTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSkip = async () => {
    void trackEvent(
      'onboarding_skipped',
      { from_step: step + 1, step_name: STEP_NAMES[step] },
      profile?.id
    );
    await updateCity(selectedCity);
    await completeOnboarding(selectedStyle, {
      country: selectedCountry,
      city: selectedCity,
    });
    router.replace('/(tabs)');
  };

  const handleFinish = async () => {
    await updateCity(selectedCity);
    await completeOnboarding(selectedStyle, {
      country: selectedCountry,
      city: selectedCity,
      occupation,
      dressCode,
      contextTags,
      referralSource: referralSource || undefined,
    });
    router.replace('/(tabs)');
  };

  if (step === 0) {
    return (
      <StepWelcomeHero
        totalSteps={TOTAL_STEPS}
        onStart={() => setStep(1)}
        onLogin={() => router.push('/auth')}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <OnboardingProgressBar
          stepIndex={step + 1}
          totalSteps={TOTAL_STEPS}
          onBack={() => setStep((s) => (Math.max(0, s - 1) as 0 | 1 | 2 | 3 | 4))}
          onSkip={handleSkip}
        />

        {step === 1 && (
          <StepStylePicker
            selectedStyle={selectedStyle}
            onSelectStyle={setSelectedStyle}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <StepLocationPicker
            selectedStyle={selectedStyle}
            selectedCountry={selectedCountry}
            selectedCity={selectedCity}
            onSelectCountry={handleSelectCountry}
            onSelectCity={setSelectedCity}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <StepRoutineContext
            occupation={occupation}
            dressCode={dressCode}
            contextTags={contextTags}
            onSelectOccupation={setOccupation}
            onSelectDressCode={setDressCode}
            onToggleContextTag={handleToggleContextTag}
            onNext={() => setStep(4)}
          />
        )}

        {step === 4 && (
          <StepAcquisition
            referralSource={referralSource}
            onSelectReferral={setReferralSource}
            onFinish={handleFinish}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { padding: 20, paddingBottom: 40 },
});
