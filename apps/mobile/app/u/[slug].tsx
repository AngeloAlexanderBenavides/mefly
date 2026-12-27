import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchPublicProfile } from '../../src/lib/api';
import { LOGO_CLEAN, resolveGarmentLayer } from '../../src/lib/fashionAssets';
import { colors, fonts, radii } from '../../src/theme/tokens';
import type { PublicProfileData } from '../../src/types/models';

export default function PublicProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = String(params.slug ?? '').trim().toLowerCase();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PublicProfileData | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicProfile(slug)
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const goHome = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topbar}>
        <Pressable
          style={styles.backBtn}
          onPress={goHome}
          accessibilityLabel="Ir a me Fly"
        >
          <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
        </Pressable>
        <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
        <View style={{ width: 38 }} />
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="small" color={colors.accentPrimary} />
          <Text style={styles.stateSub}>Cargando perfil de estilo…</Text>
        </View>
      ) : !data || !data.found ? (
        <View style={styles.centerState}>
          <View style={styles.stateIcon}>
            <Ionicons name="person-outline" size={26} color={colors.accentPrimaryHover} />
          </View>
          <Text style={styles.stateTitle}>Perfil no encontrado</Text>
          <Text style={styles.stateSub}>
            Este enlace no existe o cambió. Explora tu propio clóset en me Fly.
          </Text>
          <Pressable style={styles.ctaBtn} onPress={goHome}>
            <Text style={styles.ctaText}>Ir a me Fly</Text>
          </Pressable>
        </View>
      ) : !data.is_public ? (
        <View style={styles.centerState}>
          <View style={styles.stateIcon}>
            <Ionicons name="lock-closed-outline" size={26} color={colors.accentPrimaryHover} />
          </View>
          <Text style={styles.stateTitle}>Este perfil es privado</Text>
          <Text style={styles.stateSub}>
            La usuaria decidió mantener su vitrina de looks en privado.
          </Text>
          <Pressable style={styles.ctaBtn} onPress={goHome}>
            <Text style={styles.ctaText}>Explorar me Fly</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Editorial Public Identity Card */}
          <View style={styles.card}>
            <View style={styles.avatarRing}>
              <View style={styles.avatarCircle}>
                {data.avatar_url ? (
                  <Image
                    source={{ uri: data.avatar_url }}
                    style={styles.avatarImg}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.avatarInitial}>
                    {(data.display_name || 'M').slice(0, 1).toUpperCase()}
                  </Text>
                )}
              </View>
            </View>

            <Text style={styles.name}>{data.display_name}</Text>
            <Text style={styles.handle}>
              {`@${data.public_slug}${[data.city_name, data.country].filter(Boolean).length ? ` · ${[data.city_name, data.country].filter(Boolean).join(', ')}` : ''}`}
            </Text>

            <View style={styles.tags}>
              <View style={[styles.tag, styles.tagAccent]}>
                <Text style={[styles.tagText, styles.tagTextAccent]}>
                  Perfil público en me Fly
                </Text>
              </View>
              {data.archetype ? (
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{data.archetype}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.statsStrip}>
              <View style={styles.statCol}>
                <Text style={styles.statNum}>{data.stats?.garments ?? 0}</Text>
                <Text style={styles.statLbl}>Prendas</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCol}>
                <Text style={styles.statNum}>{data.stats?.outfits ?? 0}</Text>
                <Text style={styles.statLbl}>Outfits</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCol}>
                <Text style={styles.statNum}>{data.stats?.ootd_days ?? 0}</Text>
                <Text style={styles.statLbl}>Días OOTD</Text>
              </View>
            </View>
          </View>

          {/* Showcased Looks Grid */}
          <Text style={styles.sectionLbl}>VITRINA DE LOOKS</Text>
          {(data.outfits ?? []).length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Aún no ha compartido looks en su vitrina.</Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {(data.outfits ?? []).map((outfit) => (
                <View key={outfit.id} style={styles.tile}>
                  <View style={styles.miniCollage}>
                    {outfit.items.slice(0, 4).map((item) => (
                      <View key={item.id} style={styles.miniCell}>
                        <Image
                          source={
                            item.image_url
                              ? { uri: item.image_url }
                              : resolveGarmentLayer(item.svg_key)
                          }
                          style={styles.miniImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                  <Text style={styles.tileLabel} numberOfLines={1}>
                    {outfit.style_label || outfit.title}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <Pressable style={styles.footerCta} onPress={goHome}>
            <Text style={styles.footerCtaText}>Crea tu clóset virtual en me Fly</Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 84,
    height: 32,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 10,
  },
  stateIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3E5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    fontFamily: fonts.editorial,
    fontSize: 24,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  stateSub: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  ctaBtn: {
    marginTop: 8,
    paddingHorizontal: 26,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.surfacePure,
  },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 38,
    gap: 14,
  },
  card: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.75)',
    borderRadius: 26,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1.5,
    borderColor: colors.accentPrimary,
    padding: 2,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3E5E1',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarInitial: {
    fontFamily: fonts.editorial,
    fontSize: 32,
    color: colors.textPrimary,
  },
  name: {
    fontFamily: fonts.editorial,
    fontSize: 25,
    color: colors.textPrimary,
  },
  handle: {
    fontFamily: fonts.ui,
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
  },
  tagAccent: {
    backgroundColor: '#F3E5E1',
  },
  tagText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 11,
    color: colors.textPrimary,
  },
  tagTextAccent: {
    color: colors.accentPrimaryHover,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderTopWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.55)',
    paddingTop: 12,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(216, 204, 188, 0.65)',
  },
  statNum: {
    fontFamily: fonts.editorial,
    fontSize: 20,
    color: colors.textPrimary,
  },
  statLbl: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.textSecondary,
  },
  sectionLbl: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.5,
    color: colors.textSecondary,
    paddingHorizontal: 4,
    marginTop: 4,
  },
  emptyBox: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.textSecondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tile: {
    width: '31.6%',
    aspectRatio: 3 / 4,
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.72)',
    borderRadius: 14,
    padding: 6,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  miniCollage: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    alignContent: 'center',
    justifyContent: 'center',
  },
  miniCell: {
    width: '46%',
    height: '46%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniImg: {
    width: '100%',
    height: '100%',
  },
  tileLabel: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 4,
  },
  footerCta: {
    marginTop: 8,
    minHeight: 50,
    borderRadius: radii.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerCtaText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14,
    color: colors.surfacePure,
  },
});
