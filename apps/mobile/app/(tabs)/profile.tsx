import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../src/context/AppContext';
import { findCountryByCity, findCountryByName } from '../../src/lib/locations';
import { colors, fonts, radii } from '../../src/theme/tokens';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, garments, outfits, wearLogs, isSupabaseReady, updateCity, signOut } = useApp();
  const activeCountry = profile?.country
    ? findCountryByName(profile.country)
    : findCountryByCity(profile?.city.name);

  const firstName =
    (profile?.firstName || profile?.displayName || '').trim().split(/\s+/)[0] || 'Invitada';
  const greeting = firstName.toLowerCase() === 'invitada' ? 'Hola' : `Hola, ${firstName}`;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Text style={styles.title}>Perfil</Text>
          <View style={[styles.statusBadge, !profile?.isGuest && styles.statusCloud]}>
            <Text style={[styles.statusText, !profile?.isGuest && styles.statusTextCloud]}>
              {!profile?.isGuest ? 'Supabase activo' : isSupabaseReady ? 'Modo local' : 'Listo para Supabase'}
            </Text>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>{firstName.slice(0, 1).toUpperCase()}</Text>
          </View>
          <Text style={styles.userName}>{greeting}</Text>
          {!profile?.isGuest && profile?.email ? (
            <Text style={styles.userEmail}>{profile.email}</Text>
          ) : null}
          <Text style={styles.userArch}>
            {`Arquetipo: ${profile?.archetype || 'Casual Chic'}${profile?.country ? ` · ${profile.country}` : ''}`}
          </Text>

          {(profile?.occupation || profile?.dressCode || (profile?.contextTags?.length ?? 0) > 0) && (
            <View style={styles.metaPills}>
              {profile?.occupation && (
                <View style={styles.metaPill}>
                  <Text style={styles.metaPillText}>{profile.occupation}</Text>
                </View>
              )}
              {profile?.dressCode && (
                <View style={styles.metaPill}>
                  <Text style={styles.metaPillText}>{profile.dressCode}</Text>
                </View>
              )}
              {(profile?.contextTags ?? []).slice(0, 3).map((tag) => (
                <View key={tag} style={[styles.metaPill, styles.metaPillAccent]}>
                  <Text style={styles.metaPillText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.stats}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{garments.length}</Text>
              <Text style={styles.statLbl}>Prendas</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{outfits.length}</Text>
              <Text style={styles.statLbl}>Outfits</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{Object.keys(wearLogs).length}</Text>
              <Text style={styles.statLbl}>Días OOTD</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLbl}>
          {`CIUDAD EN ${activeCountry.flag} ${activeCountry.name.toUpperCase()}`}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityRow}>
          {activeCountry.cities.map((city) => {
            const active = profile?.city.name === city.name;
            const firstName =
    (profile?.firstName || profile?.displayName || '').trim().split(/\s+/)[0] || 'Invitada';
  const greeting = firstName.toLowerCase() === 'invitada' ? 'Hola' : `Hola, ${firstName}`;

  return (
              <Pressable key={city.name} style={[styles.cityChip, active && styles.cityChipActive]} onPress={() => updateCity(city)}>
                <Text style={[styles.cityText, active && styles.cityTextActive]}>{city.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          <Pressable style={styles.row} onPress={() => router.push('/onboarding')}>
            <Text style={styles.rowTitle}>Editar estilo y rutina</Text>
            <Text style={styles.rowRight}>{profile?.archetype} ›</Text>
          </Pressable>
          <Pressable style={styles.row} onPress={() => router.push('/upload')}>
            <Text style={styles.rowTitle}>Subir foto de outfit</Text>
            <Text style={styles.rowRight}>+ Agregar ›</Text>
          </Pressable>
          <Pressable style={styles.row} onPress={() => router.push('/share')}>
            <Text style={styles.rowTitle}>Share Card estilo Strava</Text>
            <Text style={styles.rowRight}>9:16 ›</Text>
          </Pressable>
          {profile?.isGuest ? (
            <Pressable style={[styles.row, { borderBottomWidth: 0 }]} onPress={() => router.push('/auth')}>
              <Text style={[styles.rowTitle, { color: colors.accentPrimaryHover }]}>Iniciar sesión / Crear cuenta</Text>
              <Text style={styles.rowRight}>Supabase ›</Text>
            </Pressable>
          ) : (
            <Pressable style={[styles.row, { borderBottomWidth: 0 }]} onPress={signOut}>
              <Text style={[styles.rowTitle, { color: colors.error }]}>Cerrar sesión</Text>
              <Text style={styles.rowRight}>Salir ›</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { paddingBottom: 104 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 12, paddingBottom: 10 },
  title: { fontFamily: fonts.editorial, fontSize: 28, color: colors.textPrimary },
  statusBadge: { backgroundColor: colors.accentSoft, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  statusCloud: { backgroundColor: colors.successSoft },
  statusText: { fontFamily: fonts.uiBold, fontSize: 10.5, color: colors.accentPrimaryHover },
  statusTextCloud: { color: colors.success },

  heroCard: { marginHorizontal: 18, marginTop: 6, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 24, padding: 20, alignItems: 'center' },
  avatar: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.accentSoft, borderWidth: 1.5, borderColor: colors.borderSubtle, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  avatarInitial: { fontFamily: fonts.editorial, fontSize: 26, color: colors.textPrimary },
  userName: { fontFamily: fonts.editorial, fontSize: 24, color: colors.textPrimary },
  userEmail: { fontFamily: fonts.ui, fontSize: 12, color: colors.textSecondary, marginTop: 1 },
  userArch: { fontFamily: fonts.uiMedium, fontSize: 12.5, color: colors.textSecondary, marginTop: 2 },
  metaPills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 10 },
  metaPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderSubtle },
  metaPillAccent: { backgroundColor: colors.accentSoft, borderColor: colors.accentPrimary },
  metaPillText: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.textPrimary },

  stats: { flexDirection: 'row', width: '100%', gap: 8, marginTop: 16 },
  statBox: { flex: 1, backgroundColor: colors.bgCanvas, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 14, paddingVertical: 10, alignItems: 'center' },
  statVal: { fontFamily: fonts.editorial, fontSize: 22, color: colors.textPrimary },
  statLbl: { fontFamily: fonts.ui, fontSize: 11, color: colors.textSecondary },

  sectionLbl: { fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 1.3, color: colors.textSecondary, paddingHorizontal: 18, marginTop: 22, marginBottom: 8 },
  cityRow: { paddingHorizontal: 18, gap: 8, paddingBottom: 4 },
  cityChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle },
  cityChipActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  cityText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  cityTextActive: { color: colors.textInverse },

  list: { marginHorizontal: 18, marginTop: 20, backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: 20, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
  rowTitle: { fontFamily: fonts.uiSemiBold, fontSize: 14, color: colors.textPrimary },
  rowRight: { fontFamily: fonts.ui, fontSize: 12.5, color: colors.textSecondary },
});
