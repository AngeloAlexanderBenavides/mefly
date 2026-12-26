import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '../src/context/AppContext';
import { LOGO_CLEAN } from '../src/lib/fashionAssets';
import { colors, fonts, radii } from '../src/theme/tokens';

function GoogleGIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21.8 12.23c0-.7-.06-1.38-.18-2.03H12v3.84h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.45Z"
        fill="#4285F4"
      />
      <Path
        d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.97-3.45.97-2.66 0-4.91-1.8-5.72-4.21H2.87v2.64A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <Path
        d="M6.28 13.73A6 6 0 0 1 5.97 12c0-.6.11-1.18.31-1.73V7.63H2.87A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.37l3.21-2.64Z"
        fill="#FBBC05"
      />
      <Path
        d="M12 6.06c1.5 0 2.84.51 3.9 1.52l2.92-2.92C17.05 2.99 14.75 2 12 2a10 10 0 0 0-9.13 5.63l3.41 2.64C7.09 7.86 9.34 6.06 12 6.06Z"
        fill="#EA4335"
      />
    </Svg>
  );
}

export default function AuthScreen() {
  const router = useRouter();
  const { signIn, signInWithGoogle, signUp, continueAsGuest, isSupabaseReady } = useApp();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    const res = await signInWithGoogle();
    setBusy(false);
    if (res.error) setError(res.error);
  };

  const handleSubmit = async () => {
    setError(null);
    if (mode === 'signup' && !firstName.trim()) {
      setError('Ingresa tu nombre para saludarte.');
      return;
    }
    if (!email.trim() || password.length < 6) {
      setError('Ingresa un correo válido y contraseña de al menos 6 caracteres.');
      return;
    }
    setBusy(true);
    const res =
      mode === 'signin'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password, firstName.trim(), lastName.trim());
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.replace(mode === 'signup' ? '/onboarding' : '/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.head}>
            <Image source={LOGO_CLEAN} style={styles.logo} resizeMode="contain" />
            <Pressable onPress={() => router.back()} style={styles.closeBtn} accessibilityLabel="Cerrar">
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.overline}>TU ARMARIO EN LA NUBE</Text>
          <Text style={styles.title}>
            {mode === 'signin' ? 'Bienvenida de vuelta' : 'Crea tu cuenta me Fly'}
          </Text>
          <Text style={styles.subtitle}>
            Sin nombres de usuario complicados: solo entra con Google o tu correo.
          </Text>

          {!isSupabaseReady && (
            <View style={styles.infoBanner}>
              <Text style={styles.infoBannerText}>
                Conecta <Text style={{ fontFamily: fonts.uiBold }}>EXPO_PUBLIC_SUPABASE_URL</Text> y{' '}
                <Text style={{ fontFamily: fonts.uiBold }}>EXPO_PUBLIC_SUPABASE_KEY</Text> en Vercel para
                activar Google y sincronización en la nube.
              </Text>
            </View>
          )}

          {/* Primary Google OAuth CTA */}
          <Pressable
            style={({ pressed }) => [
              styles.googleBtn,
              busy && { opacity: 0.65 },
              pressed && styles.pressed,
            ]}
            onPress={handleGoogle}
            disabled={busy}
            accessibilityRole="button"
          >
            <GoogleGIcon />
            <Text style={styles.googleText}>Continuar con Google</Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>o con tu correo</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.seg}>
            <Pressable
              style={[styles.segBtn, mode === 'signin' && styles.segActive]}
              onPress={() => {
                setMode('signin');
                setError(null);
              }}
            >
              <Text style={[styles.segText, mode === 'signin' && styles.segTextActive]}>
                Iniciar sesión
              </Text>
            </Pressable>
            <Pressable
              style={[styles.segBtn, mode === 'signup' && styles.segActive]}
              onPress={() => {
                setMode('signup');
                setError(null);
              }}
            >
              <Text style={[styles.segText, mode === 'signup' && styles.segTextActive]}>
                Crear cuenta
              </Text>
            </Pressable>
          </View>

          {mode === 'signup' && (
            <View style={styles.nameRow}>
              <View style={styles.nameCol}>
                <Text style={styles.label}>Nombre</Text>
                <TextInput
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="Ana"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  autoCapitalize="words"
                />
              </View>
              <View style={styles.nameCol}>
                <Text style={styles.label}>Apellido</Text>
                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Pérez"
                  placeholderTextColor={colors.textSecondary}
                  style={styles.input}
                  autoCapitalize="words"
                />
              </View>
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
            style={({ pressed }) => [
              styles.primaryBtn,
              (!isSupabaseReady || busy) && { opacity: 0.65 },
              pressed && styles.pressed,
            ]}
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
            <Text style={styles.guestText}>Seguir sin cuenta (modo local)</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgCanvas },
  scroll: { padding: 22, paddingBottom: 40 },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: { width: 92, height: 38 },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { fontSize: 15, color: colors.textPrimary },
  overline: {
    fontSize: 10.5,
    fontFamily: fonts.uiBold,
    letterSpacing: 1.5,
    color: colors.accentPrimaryHover,
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 28,
    color: colors.textPrimary,
    marginTop: 6,
  },
  subtitle: {
    fontFamily: fonts.ui,
    fontSize: 13.5,
    color: colors.textSecondary,
    marginTop: 6,
    lineHeight: 19,
  },
  infoBanner: {
    backgroundColor: colors.accentSoft,
    borderRadius: radii.lg,
    padding: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.accentPrimary,
  },
  infoBannerText: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.textPrimary,
    lineHeight: 17,
  },
  googleBtn: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.surfacePure,
    borderWidth: 1.3,
    borderColor: colors.borderStrong,
    borderRadius: radii.pill,
    paddingVertical: 14,
    shadowColor: '#18181A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  googleText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  dividerText: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.textSecondary,
  },
  seg: {
    flexDirection: 'row',
    backgroundColor: colors.bgSurface,
    borderRadius: radii.pill,
    padding: 4,
    marginBottom: 16,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  segActive: { backgroundColor: colors.textPrimary },
  segText: { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: colors.textSecondary },
  segTextActive: { color: colors.textInverse },
  nameRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  nameCol: { flex: 1 },
  field: { marginBottom: 14 },
  label: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.textPrimary,
  },
  errorText: {
    fontFamily: fonts.uiMedium,
    fontSize: 12,
    color: colors.error,
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryText: { fontFamily: fonts.uiSemiBold, fontSize: 14, color: colors.textInverse },
  guestBtn: {
    borderRadius: radii.pill,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  guestText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
  pressed: { opacity: 0.85 },
});
