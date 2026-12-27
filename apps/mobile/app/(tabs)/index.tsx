import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClosetStage } from '../../src/components/ClosetStage';
import {
  HomeEquippedStrip,
  HomeHeader,
  HomeWeekForecast,
} from '../../src/components/home';
import {
  HomeSpotlightTour,
  markHomeTourDone,
  readHomeTourState,
  TourRect,
  writeHomeTourState,
} from '../../src/components/HomeSpotlightTour';
import { useApp } from '../../src/context/AppContext';
import { IS_WEB } from '../../src/lib/platform';
import { colors, fonts, radii } from '../../src/theme/tokens';
import { SwipeLane } from '../../src/types/models';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();

  const frameRef = useRef<View | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const rackRef = useRef<View | null>(null);
  const actionsRef = useRef<View | null>(null);

  const [selectedZone, setSelectedZone] = useState<SwipeLane>('torso');
  const [choreographyKey, setChoreographyKey] = useState(0);
  const [tourVisible, setTourVisible] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [stepFeedback, setStepFeedback] = useState<string | null>(null);
  const [frameRect, setFrameRect] = useState<TourRect>({ x: 0, y: 0, width: winW, height: winH });
  const [targetRect, setTargetRect] = useState<TourRect | null>(null);

  const {
    profile,
    garments,
    outfits,
    wearLogs,
    equipped,
    lockedSlots,
    mood,
    weather,
    applyMood,
    stepLane,
    toggleLock,
    shuffleRecommendation,
    saveTodayOutfit,
    refreshWeather,
    showMessage,
  } = useApp();

  const realPhotoCount = useMemo(
    () => garments.filter((g) => g.source === 'photo').length,
    [garments]
  );
  const realPhotoCountRef = useRef(realPhotoCount);
  realPhotoCountRef.current = realPhotoCount;
  const onboardingCompletedRef = useRef(Boolean(profile?.onboardingCompleted));
  onboardingCompletedRef.current = Boolean(profile?.onboardingCompleted);

  const measureFrame = useCallback((): Promise<TourRect> => {
    return new Promise((resolve) => {
      if (!frameRef.current) {
        resolve({ x: 0, y: 0, width: winW, height: winH });
        return;
      }
      frameRef.current.measureInWindow((x, y, width, height) => {
        if (width > 0 && height > 0) {
          resolve({ x, y, width, height });
        } else {
          resolve({ x: 0, y: 0, width: winW, height: winH });
        }
      });
    });
  }, [winW, winH]);

  const measureStepTarget = useCallback(
    async (stepIdx: number) => {
      const frame = await measureFrame();
      setFrameRect(frame);

      if (stepIdx === 0) {
        if (IS_WEB && typeof document !== 'undefined') {
          const el = document.getElementById('mefly-nav-plus');
          if (el) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              setTargetRect({ x: r.left, y: r.top, width: r.width, height: r.height });
              return;
            }
          }
        }
        setTargetRect({
          x: frame.x + frame.width / 2 - 24,
          y: frame.y + frame.height - Math.max(14, insets.bottom + 4) - 55,
          width: 48,
          height: 48,
        });
        return;
      }

      const ref = stepIdx === 1 ? rackRef : actionsRef;
      if (!ref.current) {
        setTargetRect(null);
        return;
      }
      ref.current.measureInWindow((x, y, width, height) => {
        setTargetRect(width > 0 && height > 0 ? { x, y, width, height } : null);
      });
    },
    [measureFrame, insets.bottom]
  );

  const openTour = useCallback(
    (startStep = 0) => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      setTourStep(startStep);
      setTourVisible(true);
      setTimeout(() => void measureStepTarget(startStep), 90);
    },
    [measureStepTarget]
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let timer: ReturnType<typeof setTimeout> | null = null;

      void readHomeTourState().then((state) => {
        if (!active) return;

        if (state.status === 'replay') {
          void writeHomeTourState({ status: 'active', step: state.step });
          setStepFeedback(null);
          timer = setTimeout(() => {
            if (active) openTour(state.step);
          }, 220);
          return;
        }

        if (state.status === 'awaiting_upload') {
          if (realPhotoCountRef.current > state.photoCountBefore) {
            void writeHomeTourState({ status: 'active', step: 1 });
            setStepFeedback('¡Prendas agregadas! Ahora pruébalas');
            timer = setTimeout(() => {
              if (active) openTour(1);
            }, 260);
          } else {
            void writeHomeTourState({ status: 'active', step: 0 });
            setStepFeedback(null);
            timer = setTimeout(() => {
              if (active) openTour(0);
            }, 220);
          }
          return;
        }

        if (state.status === 'awaiting_share') {
          setTourVisible(false);
          setStepFeedback(null);
          void markHomeTourDone();
          showMessage('¡Tutorial completado! Ya dominas tu clóset.');
          return;
        }

        if (
          state.status === 'unstarted' &&
          onboardingCompletedRef.current &&
          realPhotoCountRef.current === 0
        ) {
          timer = setTimeout(() => {
            if (!active) return;
            void writeHomeTourState({ status: 'active', step: 0 });
            setStepFeedback(null);
            openTour(0);
          }, 480);
        }
      });

      return () => {
        active = false;
        if (timer) clearTimeout(timer);
      };
    }, [openTour, showMessage])
  );

  useEffect(() => {
    if (!tourVisible) return;
    const t = setTimeout(() => void measureStepTarget(tourStep), 60);
    return () => clearTimeout(t);
  }, [winW, winH, tourVisible, tourStep, measureStepTarget]);

  const handleReplayTour = () => {
    setStepFeedback(null);
    void writeHomeTourState({ status: 'active', step: 0 });
    openTour(0);
  };

  const handleTourNext = () => {
    setStepFeedback(null);
    if (tourStep < 2) {
      const next = tourStep + 1;
      setTourStep(next);
      void writeHomeTourState({ status: 'active', step: next });
      setTimeout(() => void measureStepTarget(next), 40);
    } else {
      setTourVisible(false);
      void markHomeTourDone();
    }
  };

  const handleTourSkip = () => {
    setStepFeedback(null);
    setTourVisible(false);
    void markHomeTourDone();
  };

  const handleTourPressPlus = () => {
    setStepFeedback(null);
    void writeHomeTourState({
      status: 'awaiting_upload',
      photoCountBefore: realPhotoCountRef.current,
    });
    setTourVisible(false);
    router.push('/upload');
  };

  const equippedGarments = useMemo(
    () =>
      Object.values(equipped)
        .filter((id): id is string => Boolean(id))
        .map((id) => garments.find((g) => g.id === id))
        .filter((g): g is NonNullable<typeof g> => Boolean(g)),
    [equipped, garments]
  );

  const firstName =
    (profile?.firstName || profile?.displayName || '').trim().split(/\s+/)[0] || '';
  const greetingLabel =
    firstName && firstName.toLowerCase() !== 'invitada' ? `Hola, ${firstName}` : 'Hola';

  const handleShuffleIdea = async () => {
    await shuffleRecommendation();
    setChoreographyKey((k) => k + 1);
    if (tourVisible && tourStep === 2) {
      setStepFeedback('¡Nuevo look listo! Prueba «Usar hoy» o «Share»');
    }
  };

  const handleSharePress = () => {
    if (tourVisible && tourStep === 2) {
      setStepFeedback(null);
      void writeHomeTourState({ status: 'awaiting_share' });
      setTourVisible(false);
    }
    router.push('/share');
  };

  return (
    <View ref={frameRef} collapsable={false} style={styles.safe}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          ref={scrollRef}
          scrollEnabled={!tourVisible}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <HomeHeader
            greetingLabel={greetingLabel}
            cityName={profile?.city.name ?? weather.city}
            weather={weather}
            isGuest={Boolean(profile?.isGuest)}
            showMoodStrip={garments.length >= 6}
            mood={mood}
            onPressWeather={async () => {
              await refreshWeather();
              showMessage(`${weather.current.temp_c}°C · ${weather.whisper}`);
            }}
            onPressHelp={handleReplayTour}
            onPressLogin={() => router.push('/auth')}
            onSelectMood={(m) => {
              applyMood(m);
              setChoreographyKey((k) => k + 1);
            }}
          />

          <View ref={rackRef} collapsable={false} style={styles.stageWrap}>
            <ClosetStage
              equipped={equipped}
              garments={garments}
              mood={mood}
              interactive
              selectedZone={selectedZone}
              lockedSlots={lockedSlots}
              choreographyKey={choreographyKey}
              weatherCondition={weather.current.condition}
              weatherIcon={weather.current.icon}
              onSelectZone={(zone) => {
                setSelectedZone(zone);
                if (tourVisible && tourStep === 1) {
                  setStepFeedback('¡Así se hace! Sigue probando o avanza');
                }
              }}
              onStepLane={(lane, dir) => {
                stepLane(lane, dir);
                if (tourVisible && tourStep === 1) {
                  setStepFeedback('¡Así se hace! Sigue probando o avanza');
                }
              }}
              onToggleLock={toggleLock}
              onDisabledBottomPress={() => showMessage('Vestido activo (ocupa la parte inferior)')}
            />
          </View>

          <View ref={actionsRef} collapsable={false} style={styles.actionRow}>
            <Pressable style={[styles.btn, styles.btnSoft]} onPress={handleShuffleIdea}>
              <Ionicons name="shuffle-outline" size={14} color={colors.textPrimary} />
              <Text style={styles.btnSoftText}>Otra idea</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.btnPrimary]}
              onPress={() => {
                void saveTodayOutfit();
                if (tourVisible && tourStep === 2) {
                  setStepFeedback('¡Look guardado en tu calendario!');
                }
              }}
            >
              <Ionicons name="checkmark" size={15} color={colors.textInverse} />
              <Text style={styles.btnPrimaryText}>Usar hoy</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnAccent]} onPress={handleSharePress}>
              <Ionicons name="share-outline" size={14} color="#FFFFFF" />
              <Text style={styles.btnAccentText}>Share</Text>
            </Pressable>
          </View>

          <HomeEquippedStrip
            equippedGarments={equippedGarments}
            lockedSlots={lockedSlots}
            onOpenCloset={() => router.push('/(tabs)/closet')}
            onOpenGarment={(id) => router.push(`/garment/${id}`)}
            onToggleLock={toggleLock}
          />

          <HomeWeekForecast
            weather={weather}
            wearLogs={wearLogs}
            outfits={outfits}
            garments={garments}
            onOpenCalendar={() => router.push('/(tabs)/looks')}
          />
        </ScrollView>

        <HomeSpotlightTour
          visible={tourVisible}
          step={tourStep}
          frameRect={frameRect}
          targetRect={targetRect}
          topInset={insets.top}
          stepFeedback={stepFeedback}
          onNext={handleTourNext}
          onSkip={handleTourSkip}
          onPressPlusTarget={handleTourPressPlus}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { paddingBottom: 104 },
  stageWrap: { paddingHorizontal: 14 },
  actionRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, marginTop: 12 },
  btn: {
    flexDirection: 'row',
    gap: 5,
    borderRadius: radii.pill,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSoft: { flex: 1, backgroundColor: colors.accentSoft },
  btnSoftText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textPrimary },
  btnPrimary: { flex: 1.25, backgroundColor: colors.textPrimary },
  btnPrimaryText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textInverse },
  btnAccent: { flex: 0.78, backgroundColor: colors.accentPrimary },
  btnAccentText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: '#FFFFFF' },
});
