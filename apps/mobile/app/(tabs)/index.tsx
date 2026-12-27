import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClosetStage } from '../../src/components/ClosetStage';
import { FlatlayCollage } from '../../src/components/FlatlayCollage';
import { GarmentIllustration } from '../../src/components/GarmentIllustration';
import {
  HomeSpotlightTour,
  markHomeTourDone,
  readHomeTourState,
  TourRect,
  writeHomeTourState,
} from '../../src/components/HomeSpotlightTour';
import { useApp } from '../../src/context/AppContext';
import { LOGO_CLEAN } from '../../src/lib/fashionAssets';
import { MOOD_OPTIONS } from '../../src/lib/starterCloset';
import { colors, fonts, radii } from '../../src/theme/tokens';
import { SwipeLane } from '../../src/types/models';

function resolveWeatherIonicon(
  code?: number | null,
  rain?: boolean
): keyof typeof Ionicons.glyphMap {
  if (rain || (code != null && code >= 51)) return 'rainy-outline';
  if (code === 0) return 'sunny-outline';
  if (code != null && code <= 2) return 'partly-sunny-outline';
  return 'cloudy-outline';
}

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
        if (Platform.OS === 'web' && typeof document !== 'undefined') {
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
        if (width > 0 && height > 0) {
          setTargetRect({ x, y, width, height });
        } else {
          setTargetRect(null);
        }
      });
    },
    [measureFrame, insets.bottom]
  );

  const openTour = useCallback(
    (startStep = 0) => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      setTourStep(startStep);
      setTourVisible(true);
      setTimeout(() => {
        void measureStepTarget(startStep);
      }, 90);
    },
    [measureStepTarget]
  );

  // Resume tour cleanly whenever Home gains focus (e.g. after camera/upload or share)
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

  // Re-measure active spotlight when viewport resizes
  useEffect(() => {
    if (!tourVisible) return;
    const t = setTimeout(() => {
      void measureStepTarget(tourStep);
    }, 60);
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
      setTimeout(() => {
        void measureStepTarget(next);
      }, 40);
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

  const equippedGarments = useMemo(() => {
    return Object.values(equipped)
      .filter((id): id is string => Boolean(id))
      .map((id) => garments.find((g) => g.id === id))
      .filter((g): g is NonNullable<typeof g> => Boolean(g));
  }, [equipped, garments]);

  const forecastItems = useMemo(() => {
    return (weather.daily ?? []).slice(0, 4).map((d, idx) => {
      const dateObj = new Date(`${d.date}T12:00:00`);
      const dows = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      const assignedId = wearLogs[d.date];
      const outfit = outfits.find((o) => o.id === assignedId) ?? outfits[idx % Math.max(1, outfits.length)];
      return { ...d, dow: dows[dateObj.getDay()], dayNum: dateObj.getDate(), isToday: idx === 0, outfit };
    });
  }, [weather, wearLogs, outfits]);

  const showMoodStrip = garments.length >= 6;
  const firstName =
    (profile?.firstName || profile?.displayName || '').trim().split(/\s+/)[0] || '';
  const greetingLabel =
    firstName && firstName.toLowerCase() !== 'invitada' ? `Hola, ${firstName}` : 'Hola';

  const handleSelectMood = (m: string) => {
    applyMood(m);
    setChoreographyKey((k) => k + 1);
  };

  const handleShuffleIdea = async () => {
    await shuffleRecommendation();
    setChoreographyKey((k) => k + 1);
    if (tourVisible && tourStep === 2) {
      setStepFeedback('¡Nuevo look listo! Prueba «Usar hoy» o «Share»');
    }
  };

  const handleTourSelectZone = (zone: SwipeLane) => {
    setSelectedZone(zone);
    if (tourVisible && tourStep === 1) {
      setStepFeedback('¡Así se hace! Sigue probando o avanza');
    }
  };

  const handleTourStepLane = (lane: SwipeLane, dir: -1 | 1) => {
    stepLane(lane, dir);
    if (tourVisible && tourStep === 1) {
      setStepFeedback('¡Así se hace! Sigue probando o avanza');
    }
  };

  const handleSaveTodayPress = () => {
    saveTodayOutfit();
    if (tourVisible && tourStep === 2) {
      setStepFeedback('¡Look guardado en tu calendario!');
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
        {/* Minimal Editorial Top Header */}
        <View style={styles.header}>
          <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
          <View style={styles.headerRight}>
            <Pressable
              style={styles.weatherPill}
              onPress={async () => {
                await refreshWeather();
                showMessage(`${weather.current.temp_c}°C · ${weather.whisper}`);
              }}
              accessibilityLabel="Clima actual, tocar para actualizar"
            >
              <Ionicons
                name={resolveWeatherIonicon(weather.current.weather_code, weather.flags.rain_risk)}
                size={13}
                color={colors.textSecondary}
              />
              <Text style={styles.weatherPillText} numberOfLines={1}>
                {`${weather.current.temp_c}°C · ${profile?.city.name ?? weather.city}`}
              </Text>
            </Pressable>
            <Pressable
              style={styles.helpBtn}
              onPress={handleReplayTour}
              accessibilityLabel="Ver tutorial de inicio"
            >
              <Text style={styles.helpBtnText}>?</Text>
            </Pressable>
          </View>
        </View>

        {/* Subtle Personalized Greeting */}
        <View style={styles.greetingRow}>
          <Text style={styles.greetingText}>{greetingLabel}</Text>
          {profile?.isGuest && (
            <Pressable style={styles.loginHint} onPress={() => router.push('/auth')}>
              <Text style={styles.loginHintText}>Iniciar sesión ›</Text>
            </Pressable>
          )}
        </View>

        {/* Occasion / Mood Selector Strip (only when user has enough garments) */}
        {showMoodStrip && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodStrip}>
            {MOOD_OPTIONS.map((m) => {
              const active = mood === m;
              return (
                <Pressable
                  key={m}
                  style={[styles.moodPill, active && styles.moodPillActive]}
                  onPress={() => handleSelectMood(m)}
                >
                  <Text style={[styles.moodText, active && styles.moodTextActive]}>{m}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Signature Modular Interactive Closet Stage */}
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
            onSelectZone={handleTourSelectZone}
            onStepLane={handleTourStepLane}
            onToggleLock={toggleLock}
            onDisabledBottomPress={() => showMessage('Vestido activo (ocupa la parte inferior)')}
          />
        </View>

        {/* Primary Action Row */}
        <View ref={actionsRef} collapsable={false} style={styles.actionRow}>
          <Pressable style={[styles.btn, styles.btnSoft]} onPress={handleShuffleIdea}>
            <Ionicons name="shuffle-outline" size={14} color={colors.textPrimary} />
            <Text style={styles.btnSoftText}>Otra idea</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnPrimary]} onPress={handleSaveTodayPress}>
            <Ionicons name="checkmark" size={15} color={colors.textInverse} />
            <Text style={styles.btnPrimaryText}>Usar hoy</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnAccent]} onPress={handleSharePress}>
            <Ionicons name="share-outline" size={14} color="#FFFFFF" />
            <Text style={styles.btnAccentText}>Share</Text>
          </Pressable>
        </View>

        {/* Equipped Garments with Lock Toggle */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Prendas de este look</Text>
          <Pressable onPress={() => router.push('/(tabs)/closet')}>
            <Text style={styles.sectionLink}>Ver armario ›</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.eqStrip}>
          {equippedGarments.map((g) => {
            const laneKey = (g.slot === 'dress' ? 'torso' : g.slot) as SwipeLane;
            const canLock = ['outer', 'torso', 'legs', 'shoes', 'bag'].includes(laneKey);
            const isLocked = canLock && lockedSlots.has(laneKey);
            return (
              <Pressable
                key={g.id}
                style={[styles.eqCard, isLocked && styles.eqCardLocked]}
                onPress={() => router.push(`/garment/${g.id}`)}
              >
                {canLock && (
                  <Pressable
                    style={[styles.lockBtn, isLocked && styles.lockBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleLock(laneKey);
                    }}
                    hitSlop={6}
                  >
                    <Ionicons
                      name={isLocked ? 'lock-closed' : 'lock-open-outline'}
                      size={11}
                      color={isLocked ? '#FFFFFF' : colors.textSecondary}
                    />
                  </Pressable>
                )}
                <View style={styles.eqThumb}>
                  <GarmentIllustration svgKey={g.svgKey} imageUrl={g.imageUrl} size={56} />
                </View>
                <Text style={styles.eqName} numberOfLines={1}>{g.name}</Text>
                <Text style={styles.eqMeta}>{g.color}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Compact Week Forecast */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Tu semana</Text>
          <Pressable onPress={() => router.push('/(tabs)/looks')}>
            <Text style={styles.sectionLink}>Calendario ›</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weekStrip}>
          {forecastItems.map((d) => (
            <Pressable
              key={d.date}
              style={[styles.weatherCard, d.isToday && styles.weatherCardToday]}
              onPress={() => router.push('/(tabs)/looks')}
            >
              <View>
                <View style={styles.wcDateRow}>
                  <Text style={styles.wcDow}>{d.dow} <Text style={styles.wcNum}>{d.dayNum}</Text></Text>
                  {d.isToday && (
                    <View style={styles.todayPill}>
                      <Text style={styles.todayText}>Hoy</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.wcTemp}>{d.temp_max}° / {d.temp_min}° {d.icon}</Text>
              </View>
              <View style={styles.wcThumb}>
                {d.outfit && <FlatlayCollage itemIds={d.outfit.itemIds.slice(0, 3)} garments={garments} size={46} />}
              </View>
            </Pressable>
          ))}
        </ScrollView>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, gap: 8 },
  logo: { width: 96, height: 40 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  weatherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    maxWidth: 158,
  },
  weatherPillText: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.textSecondary },
  helpBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpBtnText: {
    fontFamily: fonts.uiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },

  moodStrip: { paddingHorizontal: 16, paddingVertical: 8, gap: 7 },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 10,
  },
  greetingText: {
    fontFamily: fonts.editorial,
    fontSize: 21,
    color: colors.textPrimary,
  },
  loginHint: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
  },
  loginHintText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11.5,
    color: colors.accentPrimaryHover,
  },
  moodPill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: colors.bgSurface },
  moodPillActive: { backgroundColor: colors.textPrimary },
  moodText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  moodTextActive: { color: colors.textInverse },

  stageWrap: { paddingHorizontal: 14 },
  heroStage: {
    height: 468,
    borderRadius: radii.stage,
    backgroundColor: '#F4EDE4',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  closetLabelPill: {
    position: 'absolute',
    top: 18,
    left: 18,
    zIndex: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.78)',
  },
  closetLabelText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },

  accCol: { position: 'absolute', top: 12, right: 12, zIndex: 35, gap: 8 },
  accBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.88)', borderWidth: 1, borderColor: 'rgba(216, 204, 188, 0.75)', alignItems: 'center', justifyContent: 'center' },
  accBtnActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },

  stageHint: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  stageHintText: { fontFamily: fonts.uiMedium, fontSize: 10.5, color: colors.textSecondary },

  zoneBar: {
    position: 'absolute',
    bottom: 10,
    flexDirection: 'row',
    gap: 6,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: radii.pill,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.75)',
  },
  zonePill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  zonePillActive: {
    backgroundColor: colors.accentPrimary,
  },
  zonePillText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  zonePillTextActive: {
    color: '#FFFFFF',
  },

  actionRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, marginTop: 12 },
  btn: { flexDirection: 'row', gap: 5, borderRadius: radii.pill, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  btnSoft: { flex: 1, backgroundColor: colors.accentSoft },
  btnSoftText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textPrimary },
  btnPrimary: { flex: 1.25, backgroundColor: colors.textPrimary },
  btnPrimaryText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textInverse },
  btnAccent: { flex: 0.78, backgroundColor: colors.accentPrimary },
  btnAccentText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: '#FFFFFF' },
  starterHintWrap: { paddingHorizontal: 18, paddingTop: 8 },
  starterHintText: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  starterHintBold: {
    fontFamily: fonts.uiBold,
    color: colors.accentPrimaryHover,
  },

  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, marginTop: 22, marginBottom: 10 },
  sectionTitle: { fontFamily: fonts.editorial, fontSize: 19, color: colors.textPrimary },
  sectionLink: { fontFamily: fonts.uiBold, fontSize: 12, color: colors.accentPrimaryHover },

  eqStrip: { paddingHorizontal: 18, gap: 10 },
  eqCard: { width: 112, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: radii.lg, padding: 10, position: 'relative' },
  eqCardLocked: { borderColor: colors.accentPrimary, backgroundColor: colors.accentCardBg },
  lockBtn: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.bgSurface, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  lockBtnActive: { backgroundColor: colors.accentPrimary },
  eqThumb: { height: 62, alignItems: 'center', justifyContent: 'center' },
  eqName: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.textPrimary, marginTop: 4 },
  eqMeta: { fontFamily: fonts.ui, fontSize: 10, color: colors.textSecondary },

  weekStrip: { paddingHorizontal: 18, gap: 10, paddingBottom: 8 },
  weatherCard: { width: 204, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 18, padding: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weatherCardToday: { borderColor: colors.accentPrimary },
  wcDateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  wcDow: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textPrimary },
  wcNum: { fontFamily: fonts.ui, color: colors.textSecondary },
  todayPill: { backgroundColor: colors.accentSoft, borderRadius: 99, paddingHorizontal: 6, paddingVertical: 2 },
  todayText: { fontFamily: fonts.uiBold, fontSize: 9.5, color: colors.accentPrimaryHover },
  wcTemp: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.textPrimary, marginTop: 5 },
  wcThumb: { width: 48, height: 52, borderRadius: 11, backgroundColor: colors.bgSurface, overflow: 'hidden' },
});
