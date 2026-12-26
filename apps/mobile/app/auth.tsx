import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../src/context/AppContext';
import { LOGO_CLEAN } from '../src/lib/fashionAssets';
import { colors, fonts, radii } from '../src/theme/tokens';

export default function AuthScreen() {
  const router = useRouter();
  const { signIn, signUp, continueAsGuest, isSupabaseReady } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    if (!email.trim() || password.length < 6) {
      setError('Ingresa un correo válido y contraseña de al menos 6 caracteres.');
      return;
    }
    setBusy(true);
    const res = mode === 'signin'
      ? await signIn(email.trim(), password)
      : await signUp(email.trim(), password, name.trim());
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.replace(mode === 'signup' ? '/onboarding' : '/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.head}>
            <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
            <Pressable onPress={() => router.back()} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.overline}>TU ARMARIO EN LA NUBE</Text>
          <Text style={styles.title}>{mode === 'signin' ? 'Bienvenida de vuelta' : 'Crea tu cuenta me Fly'}</Text>
          <Text style={styles.subtitle}>
            Guarda tus prendas, fotos y looks diarios sincronizados en Supabase.
          </Text>

          {!isSupabaseReady && (
            <View style={styles.infoBanner}>
              <Text style={styles.infoBannerText}>
                Supabase aún no tiene claves en <Text style={{ fontFamily: fonts.uiBold }}>apps/mobile/.env</Text>. Puedes probar toda la app ahora mismo en modo local.
              </Text>
            </View>
          )}

          <View style={styles.seg}>
            <Pressable style={[styles.segBtn, mode === 'signin' && styles.segActive]} onPress={() => setMode('signin')}>
              <Text style={[styles.segText, mode === 'signin' && styles.segTextActive]}>Iniciar sesión</Text>
            </Pressable>
            <Pressable style={[styles.segBtn, mode === 'signup' && styles.segActive]} onPress={() => setMode('signup')}>
              <Text style={[styles.segText, mode === 'signup' && styles.segTextActive]}>Crear cuenta</Text>
            </Pressable>
          </View>

          {mode === 'signup' && (
            <View style={styles.field}>
              <Text style={styles.label}>Nombre</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Sofía"
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Correo</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="tu@correo.com"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Mínimo 6 caracteres"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
              style={styles.input}
            />
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Pressable
            style={[styles.primaryBtn, (!isSupabaseReady || busy) && { opacity: 0.65 }]}
            onPress={handleSubmit}
            disabled={busy}
          >
            <Text style={styles.primaryText}>
              {busy ? 'Cargando...' : mode === 'signin' ? 'Entrar' : 'Crear cuenta'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.guestBtn}
            onPress={async () => {
              await continueAsGuest();
              router.replace('/(tabs)');
            }}
          >
            <Text style={styles.guestText}>Seguir probando sin cuenta (modo local)</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { padding: 22, paddingBottom: 40 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  logo: { width: 92, height: 38 },
  closeBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.bgSurface, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 16, color: colors.textPrimary },
  overline: { fontSize: 11, fontFamily: fonts.uiBold, letterSpacing: 1.5, color: colors.accentPrimaryHover },
  title: { fontFamily: fonts.editorial, fontSize: 28, color: colors.textPrimary, marginTop: 6 },
  subtitle: { fontFamily: fonts.ui, fontSize: 14, color: colors.textSecondary, marginTop: 6, lineHeight: 20 },
  infoBanner: { backgroundColor: colors.accentSoft, borderRadius: radii.lg, padding: 12, marginTop: 14, borderWidth: 1, borderColor: colors.accentPrimary },
  infoBannerText: { fontFamily: fonts.ui, fontSize: 12.5, color: colors.textPrimary, lineHeight: 18 },
  seg: { flexDirection: 'row', backgroundColor: colors.bgSurface, borderRadius: radii.pill, padding: 4, marginTop: 20, marginBottom: 16 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: radii.pill, alignItems: 'center' },
  segActive: { backgroundColor: colors.textPrimary },
  segText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textSecondary },
  segTextActive: { color: colors.textInverse },
  field: { marginBottom: 14 },
  label: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.textSecondary, marginBottom: 6 },
  input: { backgroundColor: colors.surfacePure, borderWidth: 1, borderColor: colors.borderSubtle, borderRadius: radii.lg, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.ui, fontSize: 14, color: colors.textPrimary },
  errorText: { fontFamily: fonts.uiMedium, fontSize: 12, color: colors.error, marginBottom: 10 },
  primaryBtn: { backgroundColor: colors.textPrimary, borderRadius: radii.pill, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  primaryText: { fontFamily: fonts.uiSemiBold, fontSize: 14, color: colors.textInverse },
  guestBtn: { borderRadius: radii.pill, paddingVertical: 13, alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surfacePure },
  guestText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textPrimary },
});
