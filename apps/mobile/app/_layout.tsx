import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  PlayfairDisplay_500Medium_Italic,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../src/context/AppContext';
import { colors, fonts } from '../src/theme/tokens';

function RootNavigator() {
  const { ready, profile, statusMessage } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!ready || !profile) return;
    const inOnboarding = segments[0] === 'onboarding';
    const inAuth = segments[0] === 'auth';
    const inPublicProfile = segments[0] === 'u';
    if (!profile.onboardingCompleted && !inOnboarding && !inAuth && !inPublicProfile) {
      router.replace('/onboarding');
    }
  }, [ready, profile, segments, router]);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.accentPrimary} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgCanvas } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="auth" options={{ presentation: 'modal' }} />
        <Stack.Screen name="upload" options={{ presentation: 'modal' }} />
        <Stack.Screen name="share" options={{ presentation: 'modal' }} />
        <Stack.Screen name="garment/[id]" />
        <Stack.Screen name="u/[slug]" />
      </Stack>

      {statusMessage ? (
        <View
          style={[
            styles.toast,
            Platform.OS === 'web'
              ? ({ bottom: 'calc(98px + env(safe-area-inset-bottom, 0px))' } as unknown as ViewStyle)
              : undefined,
          ]}
          pointerEvents="none"
        >
          <Text style={styles.toastText}>{statusMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  const { width } = useWindowDimensions();
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_500Medium_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const styleId = 'mefly-hide-scrollbars';
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      * {
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      *::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
      }
      body, div, span {
        user-select: none;
        -webkit-user-select: none;
        caret-color: transparent;
      }
      input, textarea {
        user-select: text;
        -webkit-user-select: text;
        caret-color: auto;
      }
    `;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.accentPrimary} />
      </View>
    );
  }

  const content = (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );

  // Present the mobile-first app inside a refined iPhone frame ONLY on desktop browsers.
  // On real phones (including iPhone 13 Pro Max 428px, Dynamic Island, SE, Android),
  // render edge-to-edge full-bleed with iOS safe-area insets.
  if (Platform.OS === 'web') {
    const isDesktopWeb = width >= 520;
    if (isDesktopWeb) {
      return (
        <View style={styles.webBackdrop}>
          <View style={styles.webPhoneFrame}>{content}</View>
        </View>
      );
    }

    const mobileSafeInsets = {
      paddingTop: 'env(safe-area-inset-top, 0px)',
      paddingLeft: 'env(safe-area-inset-left, 0px)',
      paddingRight: 'env(safe-area-inset-right, 0px)',
    } as unknown as ViewStyle;

    return <View style={[styles.mobileWebRoot, mobileSafeInsets]}>{content}</View>;
  }

  return content;
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    backgroundColor: '#E8E1D7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webPhoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    maxHeight: 900,
    backgroundColor: colors.bgCanvas,
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D8CCBC',
    shadowColor: '#18181A',
    shadowOpacity: 0.16,
    shadowRadius: 36,
    shadowOffset: { width: 0, height: 18 },
  },
  mobileWebRoot: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: colors.bgCanvas,
    overflow: 'hidden',
  },
  root: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgCanvas,
  },
  toast: {
    position: 'absolute',
    bottom: 98,
    alignSelf: 'center',
    backgroundColor: colors.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
  toastText: {
    color: colors.textInverse,
    fontSize: 12,
    fontFamily: fonts.uiSemiBold,
  },
});
