import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LooksIdeasGrid } from '../../src/components/looks/LooksIdeasGrid';
import {
  LooksSegmentedHeader,
  LooksSubTab,
} from '../../src/components/looks/LooksSegmentedHeader';
import {
  OotdCalendarHeader,
  WeekDayItem,
} from '../../src/components/looks/OotdCalendarHeader';
import { OotdDayCard } from '../../src/components/looks/OotdDayCard';
import { ShareMagazineModal } from '../../src/components/looks/ShareMagazineModal';
import type {
  MagazineLookData,
  MagazineTemplate,
} from '../../src/components/magazine/magazineTypes';
import { useApp } from '../../src/context/AppContext';
import { colors, fonts } from '../../src/theme/tokens';
import type { Garment, Outfit } from '../../src/types/models';

const DOWS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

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
  const [shareLook, setShareLook] = useState<MagazineLookData | null>(null);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const weekDays = useMemo<WeekDayItem[]>(() => {
    const today = new Date();
    return [-2, -1, 0, 1, 2, 3, 4].map((offset) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      const iso = d.toISOString().slice(0, 10);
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
        dow: DOWS[d.getDay()],
        num: d.getDate(),
        label: `${DOWS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`,
        shortDate: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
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

  const handlePickPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showMessage('Necesitamos permiso para acceder a tus fotos');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setCustomPhotoUri(result.assets[0].uri);
        showMessage('¡Foto cargada en tu portada de revista! ✨');
      }
    } catch {
      showMessage('No se pudo abrir la galería en este dispositivo');
    }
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
          <Text style={styles.introHint}>
            Registra qué usaste cada día y crea tarjetas con tus prendas reales (puedes sumar tu selfie si quieres).
          </Text>
          {subTab === 'calendar' ? (
            <>
              <OotdCalendarHeader
                tempC={weather.current.temp_c}
                weatherIcon={weather.current.icon}
                weatherCondition={weather.current.condition}
                selectedDay={selectedDay}
                reminderEnabled={Boolean(profile?.reminderEnabled)}
                onToggleReminder={toggleReminder}
                weekDays={weekDays}
                selectedIso={selectedIso}
                onSelectDay={setSelectedIso}
                loggedCount={loggedCount}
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
