import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QuickLookCameraModal } from '../src/components/looks/QuickLookCameraModal';
import { MagazineCard } from '../src/components/magazine/MagazineCard';
import { MagazineTemplatePicker } from '../src/components/magazine/MagazineTemplatePicker';
import type {
  MagazineLookData,
  MagazineTemplate,
} from '../src/components/magazine/magazineTypes';
import { useApp } from '../src/context/AppContext';
import { downloadCardPng, shareCardPng } from '../src/lib/cardExport';
import { colors, fonts, radii } from '../src/theme/tokens';
import type { Garment } from '../src/types/models';

const STUDIO_CARD_ID = 'mefly-studio-magazine-card';

const PRESETS = [
  { look: 'Casual Chic', style: 'Diario' },
  { look: 'Minimalista', style: 'Ciudad' },
  { look: 'Oficina', style: 'Sastrería' },
  { look: 'Noche', style: 'Elegante' },
] as const;

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export default function ShareCardScreen() {
  const router = useRouter();
  const { profile, equipped, garments, mood, weather, showMessage } = useApp();

  const [template, setTemplate] = useState<MagazineTemplate>('catalog');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [exporting, setExporting] = useState<'save' | 'share' | null>(null);
  const [label, setLabel] = useState<{ look: string; style: string }>({
    look: mood,
    style: 'Diario',
  });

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

  const cityLabel = profile?.city.name ?? weather.city;
  const todayLabel = useMemo(() => {
    const now = new Date();
    return `${now.getDate()} ${MONTHS[now.getMonth()]}`;
  }, []);

  const magazineLook = useMemo<MagazineLookData>(
    () => ({
      title: `Hoy · ${label.look}`,
      styleLabel: label.look,
      items: equippedList,
      dateLabel: todayLabel,
      tempC: weather.current.temp_c,
      cityName: cityLabel,
      issueNumber: new Date().getDate(),
    }),
    [label.look, equippedList, todayLabel, weather.current.temp_c, cityLabel]
  );

  const pickFromGallery = async () => {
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
        setPhotoUri(result.assets[0].uri);
        showMessage('Foto cargada en tu portada de revista');
      }
    } catch {
      showMessage('No se pudo abrir la galería en este dispositivo');
    }
  };

  const handlePhotoCaptured = (uri: string) => {
    setPhotoUri(uri);
    showMessage('Foto cargada en tu portada de revista');
  };

  const safeSlug = label.look
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = `mefly-${safeSlug || 'look'}-${template}.png`;
  const shareText = `Mi look de hoy en me Fly: ${label.look} · ${equippedList.length} prendas · ${weather.current.temp_c}°C en ${cityLabel} (${label.style})`;

  const handleSavePng = async () => {
    if (exporting) return;
    setExporting('save');
    try {
      const result = await downloadCardPng(STUDIO_CARD_ID, filename);
      if (result === 'downloaded') {
        showMessage('Imagen PNG guardada — lista para tus historias');
      } else if (result === 'unsupported') {
        showMessage('Usa Compartir imagen para enviarla');
      } else {
        showMessage('No pudimos generar la imagen. Intenta de nuevo.');
      }
    } finally {
      setExporting(null);
    }
  };

  const handleShare = async () => {
    if (exporting) return;
    setExporting('share');
    try {
      const result = await shareCardPng(
        STUDIO_CARD_ID,
        filename,
        `me Fly · ${label.look}`,
        shareText
      );
      if (result === 'shared') {
        showMessage('Imagen compartida');
      } else if (result === 'downloaded') {
        showMessage('Imagen descargada — súbela a tus historias');
      } else if (result === 'error') {
        showMessage('No pudimos exportar la imagen. Intenta de nuevo.');
      }
    } finally {
      setExporting(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <View>
            <Text style={styles.overline}>EDICIÓN COMPARTIBLE</Text>
            <Text style={styles.title}>Tu Look en Revista</Text>
          </View>
          <Pressable style={styles.closeBtn} onPress={() => router.back()} accessibilityLabel="Cerrar">
            <Ionicons name="close" size={20} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.pickerWrap}>
          <MagazineTemplatePicker
            template={template}
            onSelectTemplate={setTemplate}
            hasCustomPhoto={Boolean(photoUri)}
            onPickPhoto={() => setCameraOpen(true)}
            onResetPhoto={() => setPhotoUri(null)}
          />
        </View>

        <View nativeID={STUDIO_CARD_ID} collapsable={false} style={styles.captureWrap}>
          <MagazineCard
            template={template}
            look={magazineLook}
            photoUri={photoUri}
            maxWidth={330}
          />
        </View>

        <View style={styles.photoActions}>
          <Pressable style={styles.toolBtn} onPress={() => void pickFromGallery()}>
            <Ionicons name="images-outline" size={15} color={colors.textPrimary} />
            <Text style={styles.toolBtnText}>Galería</Text>
          </Pressable>
          <Pressable style={styles.toolBtn} onPress={() => setCameraOpen(true)}>
            <Ionicons name="camera-outline" size={15} color={colors.textPrimary} />
            <Text style={styles.toolBtnText}>Cámara</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets}>
          {PRESETS.map((p) => {
            const active = label.look === p.look;
            return (
              <Pressable
                key={p.look}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setLabel(p)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.look}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.shareActionsRow}>
          <Pressable
            style={[styles.savePngBtn, exporting === 'save' && { opacity: 0.72 }]}
            disabled={Boolean(exporting)}
            onPress={() => void handleSavePng()}
          >
            <Ionicons name="download-outline" size={17} color={colors.textPrimary} />
            <Text style={styles.savePngText}>
              {exporting === 'save' ? 'Generando…' : 'Guardar PNG'}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.shareBtn, exporting === 'share' && { opacity: 0.72 }]}
            disabled={Boolean(exporting)}
            onPress={() => void handleShare()}
          >
            <Ionicons name="share-outline" size={17} color={colors.textInverse} />
            <Text style={styles.shareBtnText}>
              {exporting === 'share' ? 'Generando…' : 'Compartir imagen'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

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
    padding: 20,
    paddingBottom: 40,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  overline: {
    fontFamily: fonts.uiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.accentPrimary,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 25,
    color: colors.textPrimary,
    marginTop: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerWrap: {
    marginBottom: 14,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  toolBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingVertical: 10,
  },
  toolBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textPrimary,
  },
  presets: {
    paddingVertical: 14,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  chipText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.textPrimary,
  },
  captureWrap: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 330,
  },
  shareActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  savePngBtn: {
    flex: 0.92,
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savePngText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  shareBtn: {
    flex: 1.2,
    flexDirection: 'row',
    gap: 7,
    backgroundColor: colors.accentPrimary,
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C98A7E',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  shareBtnText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.surfacePure,
  },
});
