import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AVATAR_LOOKS } from '../../lib/fashionAssets';
import { colors, fonts, radii } from '../../theme/tokens';

interface StyleVibeMeta {
  name: string;
  num: string;
  quote: string;
}

const STYLE_VIBES: ReadonlyArray<StyleVibeMeta> = [
  {
    name: 'Casual Chic',
    num: '01',
    quote: 'Te ves arreglada en dos minutos, sin sentirte rígida.',
  },
  {
    name: 'Oficina',
    num: '02',
    quote: 'Presencia serena y comodidad de lunes a viernes.',
  },
  {
    name: 'Minimalista',
    num: '03',
    quote: 'Menos ruido visual, más intención en cada prenda.',
  },
  {
    name: 'Noche',
    num: '04',
    quote: 'Siluetas limpias y contrastes sutiles cuando cae el sol.',
  },
];

interface StepStylePickerProps {
  selectedStyle: string;
  onSelectStyle: (style: string) => void;
  onNext: () => void;
}

export function StepStylePicker({
  selectedStyle,
  onSelectStyle,
  onNext,
}: StepStylePickerProps) {
  const activeVibe =
    STYLE_VIBES.find((v) => v.name === selectedStyle) ?? STYLE_VIBES[0];

  return (
    <View style={styles.root}>
      <View>
        <Text style={styles.overline}>CAPÍTULO I · TU ESENCIA</Text>
        <Text style={styles.title}>
          {'¿Cómo quieres '}
          <Text style={styles.titleItalic}>sentirte</Text>
          {' al abrir tu clóset?'}
        </Text>
        <Text style={styles.subtitle}>
          Sin medidas ni fotos obligatorias. Elige la esencia que más va contigo.
        </Text>

        {/* Hero Editorial Lookbook Card (uses real studio WebP photo, zero piece tags) */}
        <View style={styles.stage}>
          <View style={styles.visual}>
            <Image
              source={AVATAR_LOOKS[activeVibe.name] ?? AVATAR_LOOKS['Casual Chic']}
              style={styles.photo}
              resizeMode="contain"
            />
            <Text style={styles.editionNum}>{activeVibe.num}</Text>
          </View>
          <View style={styles.caption}>
            <Text style={styles.captionTitle}>{activeVibe.name}</Text>
            <Text style={styles.captionQuote}>{`“${activeVibe.quote}”`}</Text>
          </View>
        </View>

        {/* Clean 2x2 Vibe Selector Tabs */}
        <View style={styles.tabsGrid}>
          {STYLE_VIBES.map((vibe) => {
            const active = selectedStyle === vibe.name;
            return (
              <Pressable
                key={vibe.name}
                style={({ pressed }) => [
                  styles.tab,
                  active && styles.tabActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => onSelectStyle(vibe.name)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {vibe.name}
                </Text>
                <View style={[styles.tabDot, active && styles.tabDotActive]} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        onPress={onNext}
      >
        <Text style={styles.ctaText}>{`Seguir con ${activeVibe.name} →`}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 540,
  },
  overline: {
    fontSize: 10.5,
    fontFamily: fonts.uiBold,
    letterSpacing: 1.6,
    color: colors.accentPrimaryHover,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 28,
    lineHeight: 33,
    color: colors.textPrimary,
    marginTop: 6,
  },
  titleItalic: {
    fontFamily: fonts.editorialItalic,
    color: colors.accentPrimaryHover,
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textSecondary,
    marginTop: 7,
    marginBottom: 16,
  },
  stage: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#18181A',
    shadowOpacity: 0.05,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  visual: {
    height: 276,
    backgroundColor: '#F3EEE7',
    paddingTop: 10,
    paddingBottom: 4,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  editionNum: {
    position: 'absolute',
    top: 12,
    right: 14,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(250, 248, 245, 0.9)',
    fontFamily: fonts.editorialItalic,
    fontSize: 13.5,
    color: colors.accentPrimaryHover,
  },
  caption: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 204, 188, 0.45)',
    backgroundColor: colors.surfacePure,
  },
  captionTitle: {
    fontFamily: fonts.editorial,
    fontSize: 22,
    color: colors.textPrimary,
    marginBottom: 3,
  },
  captionQuote: {
    fontFamily: fonts.ui,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  tabsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tab: {
    width: '48.4%',
    minHeight: 46,
    paddingHorizontal: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentPrimary,
  },
  tabText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.textPrimary,
  },
  tabDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.borderSubtle,
  },
  tabDotActive: {
    backgroundColor: colors.accentPrimaryHover,
    transform: [{ scale: 1.2 }],
  },
  cta: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 18,
  },
  ctaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14.5,
    color: colors.textInverse,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
});
