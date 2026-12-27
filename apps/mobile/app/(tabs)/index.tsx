import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClosetStage } from '../../src/components/ClosetStage';
import { FlatlayCollage } from '../../src/components/FlatlayCollage';
import { GarmentIllustration } from '../../src/components/GarmentIllustration';
import {
  GettingStartedCard,
  HowItWorksModal,
} from '../../src/components/HowItWorksSheet';
import { useApp } from '../../src/context/AppContext';
import { LOGO_CLEAN } from '../../src/lib/fashionAssets';
import { MOOD_OPTIONS } from '../../src/lib/starterCloset';
import { colors, fonts, radii } from '../../src/theme/tokens';
import { SwipeLane } from '../../src/types/models';

export default function HomeScreen() {
  const router = useRouter();
  const [selectedZone, setSelectedZone] = useState<SwipeLane>('torso');
  const [choreographyKey, setChoreographyKey] = useState(0);
  const [showGuide, setShowGuide] = useState(false);
  const {
    profile,
    garments,
    outfits,
    wearLogs,
    loggedDays,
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
  const hasLoggedLook = loggedDays.length > 0;

  const equippedGarments = useMemo(() => {
    return Object.values(equipped)
      .filter((id): id is string => Boolean(id))
      .map((id) => garments.find((g) => g.id === id))
      .filter((g): g is NonNullable<typeof g> => Boolean(g));
  }, [equipped, garments]);

  const todayDateLabel = useMemo(() => {
    const now = new Date();
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${now.getDate()} ${months[now.getMonth()]}`;
  }, []);

  const forecastItems = useMemo(() => {
    return (weather.daily ?? []).slice(0, 4).map((d, idx) => {
      const dateObj = new Date(`${d.date}T12:00:00`);
      const dows = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      const assignedId = wearLogs[d.date];
      const outfit = outfits.find((o) => o.id === assignedId) ?? outfits[idx % Math.max(1, outfits.length)];
      return { ...d, dow: dows[dateObj.getDay()], dayNum: dateObj.getDate(), isToday: idx === 0, outfit };
    });
  }, [weather, wearLogs, outfits]);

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
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Minimal Editorial Top Header */}
        <View style={styles.header}>
          <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
          <View style={styles.headerRight}>
            <Pressable
              style={styles.weatherPill}
              onPress={async () => {
                await refreshWeather();
                showMessage(`${weather.current.icon} ${weather.current.temp_c}°C · ${weather.whisper}`);
              }}
              accessibilityLabel="Clima actual, tocar para actualizar"
            >
              <Text style={styles.weatherPillText} numberOfLines={1}>
                {weather.current.icon} {weather.current.temp_c}°C · {profile?.city.name ?? weather.city}
              </Text>
            </Pressable>
            <Pressable style={styles.datePill} onPress={() => router.push('/(tabs)/looks')}>
              <Text style={styles.datePillText}>{todayDateLabel}</Text>
              <Ionicons name="chevron-forward" size={12} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              style={styles.iconBtn}
              onPress={() => setShowGuide(true)}
              accessibilityLabel="Cómo funciona me Fly"
            >
              <Ionicons name="help-circle-outline" size={21} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              style={styles.iconBtn}
              onPress={() => showMessage(`${weather.current.icon} ${weather.current.temp_c}°C: ${weather.whisper}`)}
              accessibilityLabel="Notificaciones"
            >
              <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
              <View style={styles.dot} />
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

        {/* Compact 3-Step Getting Started Guide */}
        <GettingStartedCard
          hasRealGarments={realPhotoCount > 0}
          hasLoggedLook={hasLoggedLook}
          onPressUpload={() => router.push('/upload')}
          onPressOpenGuide={() => setShowGuide(true)}
          onPressLooks={() => router.push('/(tabs)/looks')}
        />

        {/* Occasion / Mood Selector Strip */}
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

        {/* Signature Modular Interactive Closet Stage */}
        <View style={styles.stageWrap}>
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
            onSelectZone={setSelectedZone}
            onStepLane={stepLane}
            onToggleLock={toggleLock}
            onDisabledBottomPress={() => showMessage('Vestido activo (ocupa la parte inferior)')}
          />
        </View>

        {/* Primary Action Row */}
        <View style={styles.actionRow}>
          <Pressable style={[styles.btn, styles.btnSoft]} onPress={handleShuffleIdea}>
            <Text style={styles.btnSoftText}>✨ Otra idea</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => saveTodayOutfit()}>
            <Text style={styles.btnPrimaryText}>Usar hoy ✓</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnAccent]} onPress={() => router.push('/share')}>
            <Text style={styles.btnAccentText}>Share</Text>
          </Pressable>
        </View>

        {realPhotoCount === 0 && (
          <Pressable onPress={() => router.push('/upload')} style={styles.starterHintWrap}>
            <Text style={styles.starterHintText}>
              Ahora ves 3 prendas de ejemplo · toca <Text style={styles.starterHintBold}>+ abajo</Text> para subir tu ropa real
            </Text>
          </Pressable>
        )}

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
                    <Text style={{ fontSize: 10 }}>{isLocked ? '🔒' : '🔓'}</Text>
                  </Pressable>
                )}
                <View style={styles.eqThumb}>
                  <GarmentIllustration svgKey={g.svgKey} imageUrl={g.imageUrl} size={56} />
                </View>
                <Text style={styles.eqName} numberOfLines={1}>{g.name}</Text>
                <Text style={styles.eqMeta}>{g.source === 'photo' ? 'Tu foto' : g.category}</Text>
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

      <HowItWorksModal
        visible={showGuide}
        onClose={() => setShowGuide(false)}
        onGoUpload={() => {
          setShowGuide(false);
          router.push('/upload');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { paddingBottom: 104 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4, gap: 6 },
  logo: { width: 66, height: 30 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  weatherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    maxWidth: 136,
  },
  weatherPillText: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.textSecondary },
  datePill: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: radii.pill, paddingHorizontal: 9, paddingVertical: 5 },
  datePillText: { fontFamily: fonts.uiBold, fontSize: 11.5, color: colors.textPrimary },
  iconBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  dot: { position: 'absolute', top: 6, right: 6, width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accentPrimary, borderWidth: 1.5, borderColor: colors.bgCanvas },

  moodStrip: { paddingHorizontal: 16, paddingVertical: 8, gap: 7 },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 2,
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
  btn: { borderRadius: radii.pill, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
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
