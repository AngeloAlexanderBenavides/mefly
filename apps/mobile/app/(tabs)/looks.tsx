import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  LooksIdeasGrid,
  LooksSegmentedHeader,
  LooksSubTab,
  OotdCalendarHeader,
  OotdDayCard,
  QuickLookCameraModal,
  ShareMagazineModal,
  WeekDayItem,
} from '../../src/components/looks';
import type {
  MagazineLookData,
  MagazineTemplate,
} from '../../src/components/magazine';
import { useApp } from '../../src/context/AppContext';
import {
  DAYS_ES_SHORT,
  formatDayLabelEs,
  formatShortDateEs,
  toIsoDate,
} from '../../src/lib/formatters';
import { colors, fonts } from '../../src/theme/tokens';
import type { Garment, Outfit } from '../../src/types/models';

export default function LooksScreen() {
  const router = useRouter();
  const {
    profile,
    garments,
    outfits,
    wearLogs,
    loggedDays,
    equipped,
    weather,
    toggleFavoriteOutfit,
    tryOutfitOnAvatar,
    assignOutfitToDay,
    toggleDayLogged,
    toggleReminder,
    showMessage,
  } = useApp();

  const [subTab, setSubTab] = useState<LooksSubTab>('calendar');
  const [template, setTemplate] = useState<MagazineTemplate>('catalog');
  const [customPhotoUri, setCustomPhotoUri] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [shareLook, setShareLook] = useState<MagazineLookData | null>(null);

  const todayIso = useMemo(() => toIsoDate(), []);

  const weekDays = useMemo<WeekDayItem[]>(() => {
    const today = new Date();
    return [-2, -1, 0, 1, 2, 3, 4].map((offset) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      const iso = toIsoDate(d);
      const isFuture = iso > todayIso;
      const isLogged = loggedDays.includes(iso);
      const hasPlanned = Boolean(wearLogs[iso]);
      const status: WeekDayItem['status'] = isLogged
        ? 'logged'
        : isFuture && hasPlanned
          ? 'planned'
          : 'empty';

      return {
        iso,
        dow: DAYS_ES_SHORT[d.getDay()],
        num: d.getDate(),
        label: formatDayLabelEs(d),
        shortDate: formatShortDateEs(d),
        isToday: offset === 0,
        isFuture,
        status,
      };
    });
  }, [todayIso, loggedDays, wearLogs]);

  const [selectedIso, setSelectedIso] = useState(weekDays[2].iso);
  const selectedDay = weekDays.find((d) => d.iso === selectedIso) ?? weekDays[2];

  const garmentById = useMemo(() => {
    const map = new Map<string, Garment>();
    garments.forEach((g) => map.set(g.id, g));
    return map;
  }, [garments]);

  const activeOutfit = useMemo(() => {
    const assignedId = wearLogs[selectedIso];
    return outfits.find((o) => o.id === assignedId) ?? outfits[0];
  }, [wearLogs, selectedIso, outfits]);

  const buildMagazineLook = (outfit: Outfit, dayMeta: WeekDayItem): MagazineLookData => {
    let items = outfit.itemIds
      .map((id) => garmentById.get(id))
      .filter((g): g is Garment => Boolean(g));
    // Never show "0 prendas": fallback to currently equipped items or available garments
    if (items.length === 0) {
      const equippedItems = Object.values(equipped)
        .filter((id): id is string => Boolean(id))
        .map((id) => garmentById.get(id))
        .filter((g): g is Garment => Boolean(g));
      items = equippedItems.length > 0 ? equippedItems : garments.slice(0, 4);
    }
    const issueNum = Math.max(1, outfits.findIndex((o) => o.id === outfit.id) + 1);
    return {
      title: dayMeta.isToday && !outfit.title.startsWith('Hoy')
        ? `Hoy · ${outfit.title}`
        : outfit.title,
      styleLabel: outfit.styleLabel,
      items,
      dateLabel: dayMeta.shortDate,
      tempC: weather.current.temp_c,
      cityName: profile?.city.name ?? weather.city,
      issueNumber: issueNum,
    };
  };

  const activeMagazineLook = useMemo(
    () => (activeOutfit ? buildMagazineLook(activeOutfit, selectedDay) : null),
    [activeOutfit, selectedDay, garmentById, equipped, garments, outfits, weather, profile]
  );

  const loggedCount = useMemo(
    () => weekDays.filter((d) => d.status === 'logged').length,
    [weekDays]
  );

  const handleSwapLook = () => {
    if (!outfits.length || !activeOutfit) return;
    const idx = outfits.findIndex((o) => o.id === activeOutfit.id);
    const next = outfits[(idx + 1) % outfits.length];
    assignOutfitToDay(selectedIso, next.id);
  };

  const handleToggleLogged = () => {
    if (!activeOutfit) return;
    toggleDayLogged(selectedIso, activeOutfit.id);
  };

  const handlePickPhoto = () => {
    setCameraOpen(true);
  };

  const handlePhotoCaptured = (uri: string) => {
    setCustomPhotoUri(uri);
    showMessage('Foto cargada en tu portada de revista');
  };

  const handleShareSavedOutfit = (outfit: Outfit) => {
    setShareLook(buildMagazineLook(outfit, weekDays[2]));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
      >
        <LooksSegmentedHeader activeTab={subTab} onChangeTab={setSubTab} />

        <View>
          {subTab === 'calendar' ? (
            <>
              <OotdCalendarHeader
                tempC={weather.current.temp_c}
                weatherCode={weather.current.weather_code}
                rainRisk={weather.flags.rain_risk}
                weatherCondition={weather.current.condition}
                selectedDay={selectedDay}
                reminderEnabled={Boolean(profile?.reminderEnabled)}
                onToggleReminder={toggleReminder}
                weekDays={weekDays}
                selectedIso={selectedIso}
                onSelectDay={setSelectedIso}
              />

              {activeMagazineLook && (
                <OotdDayCard
                  look={activeMagazineLook}
                  isFuture={selectedDay.isFuture}
                  dayStatus={selectedDay.status}
                  template={template}
                  onSelectTemplate={setTemplate}
                  photoUri={customPhotoUri}
                  onPickPhoto={handlePickPhoto}
                  onResetPhoto={() => setCustomPhotoUri(null)}
                  onSwapLook={handleSwapLook}
                  onToggleLogged={handleToggleLogged}
                  onOpenShare={() => setShareLook(activeMagazineLook)}
                />
              )}
            </>
          ) : (
            <LooksIdeasGrid
              outfits={outfits}
              garments={garments}
              onTryOutfit={(id) => {
                tryOutfitOnAvatar(id);
                router.push('/(tabs)');
              }}
              onShareOutfit={handleShareSavedOutfit}
              onToggleFavorite={toggleFavoriteOutfit}
            />
          )}
        </View>
      </ScrollView>

      <ShareMagazineModal
        visible={Boolean(shareLook)}
        look={shareLook}
        template={template}
        onSelectTemplate={setTemplate}
        photoUri={customPhotoUri}
        onPickPhoto={handlePickPhoto}
        onResetPhoto={() => setCustomPhotoUri(null)}
        onClose={() => setShareLook(null)}
        onNotify={showMessage}
      />

      <QuickLookCameraModal
        visible={cameraOpen}
        onCapture={handlePhotoCaptured}
        onClose={() => setCameraOpen(false)}
        onNotify={showMessage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  scroll: {
    paddingBottom: 108,
  },
  introHint: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textSecondary,
    paddingHorizontal: 18,
    paddingTop: 2,
    paddingBottom: 8,
  },
});
