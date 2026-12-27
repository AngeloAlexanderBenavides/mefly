import React, { useEffect, useState } from 'react';
import { Image, ImageSourcePropType, Platform, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingProgressBar } from '../src/components/onboarding/OnboardingProgressBar';
import { StepAcquisition } from '../src/components/onboarding/StepAcquisition';
import { StepLocationPicker } from '../src/components/onboarding/StepLocationPicker';
import {
  ROUTINE_PRESETS,
  RoutinePreset,
  StepRoutineContext,
} from '../src/components/onboarding/StepRoutineContext';
import { StepStylePicker } from '../src/components/onboarding/StepStylePicker';
import { StepWelcomeHero } from '../src/components/onboarding/StepWelcomeHero';
import { useApp } from '../src/context/AppContext';
import { trackEvent } from '../src/lib/analytics';
import { AVATAR_LOOKS } from '../src/lib/fashionAssets';
import {
  CountryLocation,
  detectLocationByIp,
  findCountryByCity,
  findCountryByName,
  findOrCreateCountry,
} from '../src/lib/locations';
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

  const initialCountry = profile?.country
    ? findCountryByName(profile.country)
    : findCountryByCity(profile?.city.name);
  const initialCity =
    initialCountry.cities.find((c) => c.name === profile?.city.name) ?? initialCountry.cities[0];
  const initialRoutine =
    ROUTINE_PRESETS.find((r) => r.occupation === profile?.occupation) ?? ROUTINE_PRESETS[0];

  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [selectedStyle, setSelectedStyle] = useState(profile?.archetype || 'Casual Chic');
  const [selectedCountry, setSelectedCountry] = useState<CountryLocation>(initialCountry);
  const [selectedCity, setSelectedCity] = useState<CityPreset>(initialCity);
  const [selectedRoutine, setSelectedRoutine] = useState<RoutinePreset>(initialRoutine);
  const [referralSource, setReferralSource] = useState(profile?.referralSource || '');
  const [liveTempC, setLiveTempC] = useState<number | null>(null);

  // Preload Step 2 avatar WebPs while reading Step 1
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

  // Silent IP pre-detection so users automatically start on their real country/city
  useEffect(() => {
    if (profile?.country) return;
    let active = true;
    detectLocationByIp()
      .then((detected) => {
        if (!active || !detected) return;
        const nextCountry = findOrCreateCountry(
          detected.countryCode,
          detected.countryName,
          detected.city
        );
        setSelectedCountry(nextCountry);
        setSelectedCity(detected.city);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [profile?.country]);

  // Track every onboarding step viewed for drop-off funnel analysis
  useEffect(() => {
    void trackEvent(
      'onboarding_step_viewed',
      { step: step + 1, step_name: STEP_NAMES[step] },
      profile?.id
    );
  }, [step, profile?.id]);

  const handleSelectCountry = (country: CountryLocation) => {
    setSelectedCountry(country);
    setSelectedCity(country.cities[0]);
  };

  const handleSelectLocation = (country: CountryLocation, city: CityPreset) => {
    setSelectedCountry(country);
    setSelectedCity(city);
  };

  const handleSkip = async () => {
    void trackEvent(
      'onboarding_skipped',
      { from_step: step + 1, step_name: STEP_NAMES[step] },
      profile?.id
    );
    await updateCity(selectedCity);
    await completeOnboarding(selectedStyle, {
      country: selectedCountry.name,
      city: selectedCity,
    });
    router.replace('/(tabs)');
  };

  const handleFinish = async () => {
    await updateCity(selectedCity);
    await completeOnboarding(selectedStyle, {
      country: selectedCountry.name,
      city: selectedCity,
      occupation: selectedRoutine.occupation,
      dressCode: selectedRoutine.dressCode,
      contextTags: selectedRoutine.contextTags,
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
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <OnboardingProgressBar
          stepIndex={step + 1}
          totalSteps={TOTAL_STEPS}
          onBack={() => setStep((s) => (Math.max(0, s - 1) as 0 | 1 | 2 | 3 | 4))}
          onSkip={step < 4 ? handleSkip : undefined}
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
            selectedCountry={selectedCountry}
            selectedCity={selectedCity}
            onSelectCountry={handleSelectCountry}
            onSelectCity={setSelectedCity}
            onSelectLocation={handleSelectLocation}
            onWeatherLoaded={(tempC) => setLiveTempC(tempC)}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <StepRoutineContext
            selectedOccupation={selectedRoutine.occupation}
            onSelectRoutine={setSelectedRoutine}
            onNext={() => setStep(4)}
          />
        )}

        {step === 4 && (
          <StepAcquisition
            selectedStyle={selectedStyle}
            cityName={selectedCity.name}
            tempC={liveTempC}
            routineLabel={selectedRoutine.shortTitle}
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
  scroll: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 18, paddingBottom: 34 },
});
