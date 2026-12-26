import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AvatarCanvas } from '../../src/components/AvatarCanvas';
import { FlatlayCollage } from '../../src/components/FlatlayCollage';
import { useApp } from '../../src/context/AppContext';
import { EMPTY_EQUIPPED } from '../../src/lib/starterCloset';
import { colors, fonts, radii } from '../../src/theme/tokens';
import { EquippedMap } from '../../src/types/models';

export default function LooksScreen() {
  const router = useRouter();
  const {
    profile,
    garments,
    outfits,
    wearLogs,
    weather,
    toggleFavoriteOutfit,
    tryOutfitOnAvatar,
    assignOutfitToDay,
    toggleReminder,
  } = useApp();

  const [subTab, setSubTab] = useState<'calendar' | 'ideas'>('calendar');
  const [heroMode, setHeroMode] = useState<'avatar' | 'flatlay'>('avatar');
  const [filter, setFilter] = useState('all');

  const weekDays = useMemo(() => {
    const today = new Date();
    const dows = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return [-2, -1, 0, 1, 2, 3, 4].map((offset) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      return {
        iso: d.toISOString().slice(0, 10),
        dow: dows[d.getDay()],
        num: d.getDate(),
        label: `${dows[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`,
        isToday: offset === 0,
      };
    });
  }, []);

  const [selectedIso, setSelectedIso] = useState(weekDays[2].iso);
  const selectedDay = weekDays.find((d) => d.iso === selectedIso) ?? weekDays[2];

  const activeOutfit = useMemo(() => {
    const assignedId = wearLogs[selectedIso];
    return outfits.find((o) => o.id === assignedId) ?? outfits[0];
  }, [wearLogs, selectedIso, outfits]);

  const activeEquipped = useMemo<EquippedMap>(() => {
    const map: EquippedMap = { ...EMPTY_EQUIPPED };
    activeOutfit?.itemIds.forEach((id) => {
      const g = garments.find((x) => x.id === id);
      if (g) map[g.slot] = g.id;
    });
    return map;
  }, [activeOutfit, garments]);

  const filteredOutfits = useMemo(() => {
    if (filter === 'all') return outfits;
    if (filter === 'saved') return outfits.filter((o) => o.isFavorite);
    if (filter === 'ootd') return outfits.filter((o) => o.kind === 'ootd');
    return outfits.filter((o) => o.styleLabel === filter);
  }, [outfits, filter]);

  const cycleDayOutfit = () => {
    if (!outfits.length || !activeOutfit) return;
    const idx = outfits.findIndex((o) => o.id === activeOutfit.id);
    const next = outfits[(idx + 1) % outfits.length];
    assignOutfitToDay(selectedIso, next.id);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Sub-tab Segmented Bar */}
        <View style={styles.segWrap}>
          <View style={styles.segBar}>
            <Pressable style={[styles.segPill, subTab === 'calendar' && styles.segActive]} onPress={() => setSubTab('calendar')}>
              <Text style={[styles.segText, subTab === 'calendar' && styles.segTextActive]}>Calendario OOTD</Text>
            </Pressable>
            <Pressable style={[styles.segPill, subTab === 'ideas' && styles.segActive]} onPress={() => setSubTab('ideas')}>
              <Text style={[styles.segText, subTab === 'ideas' && styles.segTextActive]}>Guardados e Ideas</Text>
            </Pressable>
          </View>
        </View>

        {subTab === 'calendar' ? (
          <>
            <View style={styles.weatherBar}>
              <View>
                <Text style={styles.tempTitle}>{weather.current.temp_c}°C {weather.current.icon}</Text>
                <Text style={styles.dateSub}>{selectedDay.label} · {weather.current.condition}</Text>
              </View>
              <Pressable
                style={[styles.switch, !profile?.reminderEnabled && styles.switchOff]}
                onPress={toggleReminder}
              >
                <View style={styles.knob}>
                  <Text style={{ fontSize: 10 }}>🔔</Text>
                </View>
              </Pressable>
            </View>

            <View style={styles.weekStrip}>
              {weekDays.map((d) => {
                const active = d.iso === selectedIso;
                const hasLook = Boolean(wearLogs[d.iso]);
                return (
                  <Pressable key={d.iso} style={styles.dayBtn} onPress={() => setSelectedIso(d.iso)}>
                    <Text style={[styles.dayDow, active && styles.dayDowActive]}>{d.dow}</Text>
                    <View style={[styles.dayCircle, active && styles.dayCircleActive]}>
                      <Text style={[styles.dayNum, active && styles.dayNumActive]}>{d.num}</Text>
                      {hasLook && <View style={[styles.dayDot, active && styles.dayDotActive]} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {activeOutfit && (
              <View style={styles.heroCard}>
                <View style={styles.heroHead}>
                  <View>
                    <Text style={styles.heroTitle}>{activeOutfit.title}</Text>
                    <Text style={styles.heroSub}>{activeOutfit.itemIds.length} prendas · {activeOutfit.styleLabel}</Text>
                  </View>
                  <View style={styles.miniToggle}>
                    <Pressable style={[styles.miniBtn, heroMode === 'avatar' && styles.miniBtnActive]} onPress={() => setHeroMode('avatar')}>
                      <Text style={[styles.miniText, heroMode === 'avatar' && styles.miniTextActive]}>Avatar</Text>
                    </Pressable>
                    <Pressable style={[styles.miniBtn, heroMode === 'flatlay' && styles.miniBtnActive]} onPress={() => setHeroMode('flatlay')}>
                      <Text style={[styles.miniText, heroMode === 'flatlay' && styles.miniTextActive]}>Prendas</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.heroCanvas}>
                  {heroMode === 'avatar' ? (
                    <AvatarCanvas equipped={activeEquipped} garments={garments} mood={activeOutfit.styleLabel} height={282} />
                  ) : (
                    <FlatlayCollage itemIds={activeOutfit.itemIds} garments={garments} size={220} />
                  )}
                </View>

                <View style={styles.heroActions}>
                  <Pressable style={styles.btnOutline} onPress={cycleDayOutfit}>
                    <Text style={styles.btnOutlineText}>Otro look</Text>
                  </Pressable>
                  <Pressable style={styles.btnAccent} onPress={() => router.push('/share')}>
                    <Text style={styles.btnAccentText}>Share Card</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {[
                { key: 'all', label: 'Todos' },
                { key: 'saved', label: 'Guardados' },
                { key: 'ootd', label: 'Mis OOTD' },
                { key: 'Casual Chic', label: 'Casual Chic' },
                { key: 'Oficina', label: 'Oficina' },
                { key: 'Noche', label: 'Noche' },
              ].map((c) => (
                <Pressable key={c.key} style={[styles.chip, filter === c.key && styles.chipActive]} onPress={() => setFilter(c.key)}>
                  <Text style={[styles.chipText, filter === c.key && styles.chipTextActive]}>{c.label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.grid}>
              {filteredOutfits.map((o) => (
                <View key={o.id} style={styles.outfitCard}>
                  <Pressable
                    style={styles.outfitCanvas}
                    onPress={() => {
                      tryOutfitOnAvatar(o.id);
                      router.push('/(tabs)');
                    }}
                  >
                    <View style={styles.styleBadge}>
                      <Text style={styles.styleBadgeText}>{o.styleLabel}</Text>
                    </View>
                    <FlatlayCollage itemIds={o.itemIds} garments={garments} size={142} />
                    <View style={styles.tryPill}>
                      <Text style={styles.tryPillText}>Probar</Text>
                    </View>
                  </Pressable>
                  <View style={styles.outfitFooter}>
                    <Text style={styles.outfitName} numberOfLines={1}>{o.title}</Text>
                    <Pressable onPress={() => toggleFavoriteOutfit(o.id)} hitSlop={8}>
                      <Ionicons
                        name={o.isFavorite ? 'bookmark' : 'bookmark-outline'}
                        size={17}
                        color={o.isFavorite ? colors.accentPrimaryHover : colors.textSecondary}
                      />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { paddingBottom: 104 },
  segWrap: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 8 },
  segBar: { flexDirection: 'row', backgroundColor: colors.bgSurface, borderRadius: radii.pill, padding: 3 },
  segPill: { flex: 1, paddingVertical: 9, borderRadius: radii.pill, alignItems: 'center' },
  segActive: { backgroundColor: colors.textPrimary },
  segText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  segTextActive: { color: colors.textInverse },

  weatherBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 10 },
  tempTitle: { fontFamily: fonts.editorial, fontSize: 24, color: colors.textPrimary },
  dateSub: { fontFamily: fonts.ui, fontSize: 12.5, color: colors.textSecondary },
  switch: { width: 48, height: 28, borderRadius: 14, backgroundColor: colors.accentPrimary, padding: 3, alignItems: 'flex-end', justifyContent: 'center' },
  switchOff: { backgroundColor: colors.borderSubtle, alignItems: 'flex-start' },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },

  weekStrip: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8 },
  dayBtn: { flex: 1, alignItems: 'center', gap: 6 },
  dayDow: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.textSecondary },
  dayDowActive: { color: colors.textPrimary },
  dayCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  dayCircleActive: { backgroundColor: colors.accentPrimary },
  dayNum: { fontFamily: fonts.uiBold, fontSize: 13.5, color: colors.textPrimary },
  dayNumActive: { color: '#FFFFFF' },
  dayDot: { position: 'absolute', bottom: 4, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.accentPrimary },
  dayDotActive: { backgroundColor: '#FFFFFF' },

  heroCard: { marginHorizontal: 18, marginTop: 10, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 26, padding: 14 },
  heroHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  heroTitle: { fontFamily: fonts.uiBold, fontSize: 15, color: colors.textPrimary },
  heroSub: { fontFamily: fonts.ui, fontSize: 11.5, color: colors.textSecondary },
  miniToggle: { flexDirection: 'row', backgroundColor: colors.bgSurface, borderRadius: 99, padding: 3 },
  miniBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  miniBtnActive: { backgroundColor: colors.surfacePure },
  miniText: { fontFamily: fonts.uiBold, fontSize: 11, color: colors.textSecondary },
  miniTextActive: { color: colors.textPrimary },
  heroCanvas: { height: 290, backgroundColor: colors.bgCanvas, borderRadius: 20, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 8 },
  heroActions: { flexDirection: 'row', gap: 9, marginTop: 12 },
  btnOutline: { flex: 1, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radii.pill, paddingVertical: 11, alignItems: 'center' },
  btnOutlineText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textPrimary },
  btnAccent: { flex: 1, backgroundColor: colors.accentPrimary, borderRadius: radii.pill, paddingVertical: 11, alignItems: 'center' },
  btnAccentText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: '#FFFFFF' },

  chips: { paddingHorizontal: 18, paddingVertical: 10, gap: 7 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderSubtle },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accentPrimary },
  chipText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.textPrimary },

  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10 },
  outfitCard: { width: '48.2%', gap: 6 },
  outfitCanvas: { aspectRatio: 0.82, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 18, padding: 6, position: 'relative', overflow: 'hidden' },
  styleBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(250,248,245,0.92)', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 3, zIndex: 10, borderWidth: 1, borderColor: colors.borderSubtle },
  styleBadgeText: { fontFamily: fonts.uiBold, fontSize: 9, color: colors.textSecondary, textTransform: 'uppercase' },
  tryPill: { position: 'absolute', bottom: 8, left: 8, backgroundColor: colors.textPrimary, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4, zIndex: 10 },
  tryPillText: { fontFamily: fonts.uiBold, fontSize: 9.5, color: colors.textInverse },
  outfitFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 3 },
  outfitName: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textPrimary, flex: 1, marginRight: 6 },
});
