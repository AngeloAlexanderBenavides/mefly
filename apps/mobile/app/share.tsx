import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClosetStage } from '../src/components/ClosetStage';
import { useApp } from '../src/context/AppContext';
import { LOGO_CLEAN, resolveGarmentLayer } from '../src/lib/fashionAssets';
import { colors, fonts, radii } from '../src/theme/tokens';
import { Garment } from '../src/types/models';

const DEFAULT_SELFIE = require('../assets/brand/ref-share-card.jpg');

const PRESETS = [
  { look: 'Casual Chic', style: 'Diario' },
  { look: 'Minimalista', style: 'Ciudad' },
  { look: 'Oficina', style: 'Sastrería' },
  { look: 'Noche', style: 'Elegante' },
];

export default function ShareCardScreen() {
  const router = useRouter();
  const { profile, equipped, garments, mood, weather, showMessage } = useApp();
  const [mode, setMode] = useState<'selfie' | 'closet' | 'sticker'>('selfie');
  const [overlaySide, setOverlaySide] = useState<'left' | 'right'>('right');
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [label, setLabel] = useState({ look: mood, style: 'Diario' });

  const equippedList = useMemo(() => {
    const byId = new Map<string, Garment>();
    garments.forEach((g) => byId.set(g.id, g));
    return [
      equipped.outer,
      equipped.dress,
      equipped.torso,
      equipped.legs,
      equipped.shoes,
      equipped.bag,
    ]
      .filter((id): id is string => Boolean(id))
      .map((id) => byId.get(id))
      .filter((g): g is Garment => Boolean(g));
  }, [equipped, garments]);

  const itemCount = equippedList.length || 3;
  const cityLabel = profile?.city.name ?? weather.city;
  const todayLabel = useMemo(() => {
    const now = new Date();
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${now.getDate()} ${months[now.getMonth()]}`;
  }, []);

  const pickSelfie = async (useCamera: boolean) => {
    try {
      const perm = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!perm.granted) {
        showMessage('Necesitamos permiso para acceder a tus fotos');
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });

      if (!result.canceled && result.assets[0]?.uri) {
        setSelfieUri(result.assets[0].uri);
      }
    } catch {
      showMessage('No se pudo abrir la galería/cámara en este dispositivo');
    }
  };

  const renderSource = (g: Garment) =>
    g.imageUrl ? { uri: g.imageUrl } : resolveGarmentLayer(g.svgKey);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Mi look de hoy en me Fly: ${label.look} · ${itemCount} prendas · ${weather.current.temp_c}°C en ${cityLabel} (${label.style})`,
      });
    } catch {
      showMessage('Listo para compartir en Stories');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Text style={styles.title}>Share Card · Strava</Text>
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={20} color={colors.textPrimary} />
          </Pressable>
        </View>

        {/* 3 Real Share Formats */}
        <View style={styles.segBar}>
          <Pressable style={[styles.segBtn, mode === 'selfie' && styles.segActive]} onPress={() => setMode('selfie')}>
            <Text style={[styles.segText, mode === 'selfie' && styles.segTextActive]}>Tu Selfie</Text>
          </Pressable>
          <Pressable style={[styles.segBtn, mode === 'closet' && styles.segActive]} onPress={() => setMode('closet')}>
            <Text style={[styles.segText, mode === 'closet' && styles.segTextActive]}>Mi Clóset</Text>
          </Pressable>
          <Pressable style={[styles.segBtn, mode === 'sticker' && styles.segActive]} onPress={() => setMode('sticker')}>
            <Text style={[styles.segText, mode === 'sticker' && styles.segTextActive]}>Sticker</Text>
          </Pressable>
        </View>

        {/* ---------------- FORMAT 1: TU SELFIE (Strava de Moda) ---------------- */}
        {mode === 'selfie' && (
          <>
            <View style={styles.selfieStage}>
              <Image
                source={selfieUri ? { uri: selfieUri } : DEFAULT_SELFIE}
                style={styles.bgPhoto}
                resizeMode="cover"
              />
              <View style={styles.selfieScrim} pointerEvents="none" />

              {/* Editorial Overlay Column (movable left ↔ right so it never covers your face!) */}
              <View
                pointerEvents="none"
                style={[
                  styles.stravaOverlay,
                  overlaySide === 'left' ? styles.overlayLeft : styles.overlayRight,
                ]}
              >
                <Text style={styles.stravaLbl}>LOOK</Text>
                <Text style={styles.stravaVal}>{label.look}</Text>

                <Text style={styles.stravaLbl}>PRENDAS · {itemCount}</Text>
                <View style={styles.miniPiecesRow}>
                  {equippedList.slice(0, 4).map((g) => (
                    <View key={g.id} style={styles.miniPieceChip}>
                      <Image source={renderSource(g)} style={styles.miniPieceImg} resizeMode="contain" />
                    </View>
                  ))}
                </View>

                <Text style={styles.stravaLbl}>CLIMA</Text>
                <Text style={styles.stravaValSmall}>
                  {weather.current.icon} {weather.current.temp_c}°C · {cityLabel}
                </Text>

                <Text style={styles.brandWord}>me Fly</Text>
                <Text style={styles.brandSub}>{todayLabel} · {label.style.toLowerCase()}</Text>
              </View>
            </View>

            <View style={styles.selfieActions}>
              <Pressable style={styles.toolBtn} onPress={() => pickSelfie(false)}>
                <Ionicons name="images-outline" size={15} color={colors.textPrimary} />
                <Text style={styles.toolBtnText}>Galería</Text>
              </Pressable>
              <Pressable style={styles.toolBtn} onPress={() => pickSelfie(true)}>
                <Ionicons name="camera-outline" size={15} color={colors.textPrimary} />
                <Text style={styles.toolBtnText}>Cámara</Text>
              </Pressable>
              <Pressable
                style={styles.toolBtn}
                onPress={() => setOverlaySide((s) => (s === 'right' ? 'left' : 'right'))}
              >
                <Ionicons name="swap-horizontal-outline" size={15} color={colors.textPrimary} />
                <Text style={styles.toolBtnText}>{overlaySide === 'right' ? 'Izquierda' : 'Derecha'}</Text>
              </Pressable>
            </View>
          </>
        )}

        {/* ---------------- FORMAT 2: MI CLÓSET (Story 9:16 sin selfie) ---------------- */}
        {mode === 'closet' && (
          <View style={styles.closetStoryCard}>
            <View style={styles.storyHead}>
              <Image source={LOGO_CLEAN} style={styles.storyLogo} resizeMode="contain" />
              <Text style={styles.storyDate}>
                {todayLabel} · {weather.current.icon} {weather.current.temp_c}°C
              </Text>
            </View>

            <View style={styles.storyClosetWrap}>
              <ClosetStage
                equipped={equipped}
                garments={garments}
                mood={label.look}
                height={330}
                interactive={false}
                weatherCondition={weather.current.condition}
              />
            </View>

            <View style={styles.storyFoot}>
              <View>
                <Text style={styles.storyOverline}>LOOK DEL DÍA</Text>
                <Text style={styles.storyTitle}>{label.look}</Text>
              </View>
              <View style={styles.storyMetaRight}>
                <Text style={styles.storyMetaVal}>{itemCount} prendas</Text>
                <Text style={styles.storyMetaSub}>{cityLabel}</Text>
              </View>
            </View>
          </View>
        )}

        {/* ---------------- FORMAT 3: STICKER ---------------- */}
        {mode === 'sticker' && (
          <View style={styles.stickerCard}>
            <View style={styles.stickerGrid}>
              {equippedList.slice(0, 4).map((g) => (
                <View key={g.id} style={styles.stickerCell}>
                  <Image source={renderSource(g)} style={styles.stickerImg} resizeMode="contain" />
                </View>
              ))}
            </View>
            <View style={styles.stickerTextCol}>
              <Text style={styles.stravaLbl}>OUTFIT</Text>
              <Text style={styles.stickerTitle}>{label.look}</Text>
              <Text style={styles.stickerMeta}>
                {itemCount} prendas · {weather.current.temp_c}°C
              </Text>
              <Text style={styles.brandWord}>me Fly</Text>
              <Text style={styles.brandSub}>{label.style.toLowerCase()}</Text>
            </View>
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets}>
          {PRESETS.map((p) => {
            const active = label.look === p.look;
            return (
              <Pressable key={p.look} style={[styles.chip, active && styles.chipActive]} onPress={() => setLabel(p)}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.look}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable style={styles.shareBtn} onPress={handleShare}>
          <Ionicons name="share-outline" size={18} color={colors.textInverse} />
          <Text style={styles.shareBtnText}>Compartir en Instagram / WhatsApp</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { padding: 20, paddingBottom: 40 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontFamily: fonts.editorial, fontSize: 24, color: colors.textPrimary },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.bgSurface, alignItems: 'center', justifyContent: 'center' },
  segBar: { flexDirection: 'row', backgroundColor: colors.bgSurface, borderRadius: radii.pill, padding: 3, marginBottom: 14 },
  segBtn: { flex: 1, paddingVertical: 8.5, borderRadius: radii.pill, alignItems: 'center' },
  segActive: { backgroundColor: colors.textPrimary },
  segText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  segTextActive: { color: colors.textInverse },

  /* Format 1: Selfie Strava */
  selfieStage: { height: 430, borderRadius: 24, overflow: 'hidden', position: 'relative', backgroundColor: '#1E1D1B' },
  bgPhoto: { width: '100%', height: '100%' },
  selfieScrim: { position: 'absolute', inset: 0, backgroundColor: 'rgba(20, 18, 16, 0.22)' },
  stravaOverlay: { position: 'absolute', top: 30, bottom: 26, justifyContent: 'flex-end', maxWidth: 168 },
  overlayRight: { right: 16, alignItems: 'flex-end' },
  overlayLeft: { left: 16, alignItems: 'flex-start' },
  stravaLbl: { fontFamily: fonts.uiBold, fontSize: 9.5, letterSpacing: 1.6, color: 'rgba(255,255,255,0.88)', marginTop: 10 },
  stravaVal: { fontFamily: fonts.editorial, fontSize: 25, color: '#FFFFFF', lineHeight: 28 },
  stravaValSmall: { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: '#FFFFFF', marginTop: 2 },
  miniPiecesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 6, justifyContent: 'flex-end' },
  miniPieceChip: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniPieceImg: { width: '100%', height: '100%' },
  brandWord: { fontFamily: fonts.uiBold, fontSize: 21, color: '#FFFFFF', marginTop: 18 },
  brandSub: { fontFamily: fonts.uiMedium, fontSize: 11, color: 'rgba(255,255,255,0.88)' },

  selfieActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  toolBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingVertical: 9,
  },
  toolBtnText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textPrimary },

  /* Format 2: Closet Story */
  closetStoryCard: {
    borderRadius: 24,
    backgroundColor: '#F4EDE4',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  storyHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  storyLogo: { width: 64, height: 28 },
  storyDate: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, color: colors.textSecondary },
  storyClosetWrap: { overflow: 'hidden' },
  storyFoot: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 16,
    paddingTop: 6,
    backgroundColor: '#F4EDE4',
  },
  storyOverline: { fontFamily: fonts.uiBold, fontSize: 9.5, letterSpacing: 1.5, color: colors.accentPrimaryHover },
  storyTitle: { fontFamily: fonts.editorial, fontSize: 25, color: colors.textPrimary, marginTop: 1 },
  storyMetaRight: { alignItems: 'flex-end' },
  storyMetaVal: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textPrimary },
  storyMetaSub: { fontFamily: fonts.ui, fontSize: 11, color: colors.textSecondary },

  /* Format 3: Sticker */
  stickerCard: {
    height: 360,
    borderRadius: 24,
    backgroundColor: '#22201E',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stickerGrid: {
    width: '54%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stickerCell: {
    width: '46%',
    aspectRatio: 0.9,
    borderRadius: 14,
    backgroundColor: 'rgba(250, 248, 245, 0.95)',
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickerImg: { width: '100%', height: '100%' },
  stickerTextCol: { flex: 1, alignItems: 'flex-end' },
  stickerTitle: { fontFamily: fonts.editorial, fontSize: 24, color: '#FFFFFF', textAlign: 'right', lineHeight: 27 },
  stickerMeta: { fontFamily: fonts.uiMedium, fontSize: 11.5, color: 'rgba(255,255,255,0.82)', marginTop: 6, textAlign: 'right' },

  presets: { paddingVertical: 14, gap: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderSubtle },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accentPrimary },
  chipText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.textPrimary },

  shareBtn: { flexDirection: 'row', gap: 8, backgroundColor: colors.textPrimary, borderRadius: radii.pill, paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  shareBtnText: { fontFamily: fonts.uiSemiBold, fontSize: 14, color: colors.textInverse },
});
