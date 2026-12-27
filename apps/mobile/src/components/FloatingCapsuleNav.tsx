import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors, fonts } from '../theme/tokens';

export interface FloatingCapsuleNavProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  navigation: {
    navigate: (name: string) => void;
  };
}

type NavRouteName = 'index' | 'closet' | 'looks' | 'profile';

const NAV_ITEMS: ReadonlyArray<
  | { name: NavRouteName; label: string }
  | { name: '__plus__'; label: '' }
> = [
  { name: 'index', label: 'Inicio' },
  { name: 'closet', label: 'Armario' },
  { name: '__plus__', label: '' },
  { name: 'looks', label: 'Looks' },
  { name: 'profile', label: 'Perfil' },
];

function NavIcon({ name, color }: { name: NavRouteName; color: string }) {
  switch (name) {
    case 'index':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 10.5 12 3l9 7.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M5 9.5V19a1.5 1.5 0 0 0 1.5 1.5H10v-5a2 2 0 0 1 4 0v5h3.5A1.5 1.5 0 0 0 19 19V9.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'closet':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'looks':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Rect
            x={7}
            y={3}
            width={13}
            height={15}
            rx={2.5}
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M4 7v11.5A2.5 2.5 0 0 0 6.5 21H16"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'profile':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={1.8} />
          <Path
            d="M4.5 20a7.5 7.5 0 0 1 15 0"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
}

export function FloatingCapsuleNav({ state, navigation }: FloatingCapsuleNavProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const blurActiveWeb = () => {
    if (
      Platform.OS === 'web' &&
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
  };

  const webBlurStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        } as unknown as ViewStyle)
      : undefined;

  const webBottomStyle =
    Platform.OS === 'web'
      ? ({
          bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))',
        } as unknown as ViewStyle)
      : { bottom: Math.max(14, insets.bottom + 4) };

  return (
    <View
      style={[
        styles.capsule,
        webBottomStyle,
        webBlurStyle,
      ]}
      accessibilityRole="tablist"
    >
      {NAV_ITEMS.map((item) => {
        if (item.name === '__plus__') {
          return (
            <View key="plus" style={styles.slot}>
              <Pressable
                nativeID="mefly-nav-plus"
                style={({ pressed }) => [
                  styles.fab,
                  pressed && styles.fabPressed,
                ]}
                onPress={() => {
                  blurActiveWeb();
                  router.push('/upload');
                }}
                accessibilityLabel="Agregar prenda"
                accessibilityRole="button"
              >
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M12 5v14M5 12h14"
                    stroke={colors.surfacePure}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                </Svg>
              </Pressable>
            </View>
          );
        }

        const routeIndex = state.routes.findIndex((r) => r.name === item.name);
        const focused = state.index === routeIndex;
        const tint = focused ? colors.textPrimary : colors.textSecondary;

        return (
          <Pressable
            key={item.name}
            style={({ pressed }) => [styles.slot, styles.navItem, pressed && styles.navPressed]}
            onPress={() => {
              blurActiveWeb();
              navigation.navigate(item.name);
            }}
            accessibilityLabel={item.label}
            accessibilityState={{ selected: focused }}
            accessibilityRole="tab"
          >
            <View style={[styles.iconPill, focused && styles.iconPillActive]}>
              <NavIcon name={item.name} color={tint} />
            </View>
            <Text style={[styles.label, focused && styles.labelActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  capsule: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(250, 248, 245, 0.88)',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 9999,
    shadowColor: '#18181A',
    shadowOpacity: 0.09,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItem: {
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  navPressed: {
    transform: [{ scale: 0.94 }],
  },
  iconPill: {
    width: 38,
    height: 26,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: colors.accentSoft,
  },
  label: {
    fontFamily: fonts.uiMedium,
    fontSize: 11,
    color: colors.textSecondary,
  },
  labelActive: {
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    borderWidth: 3,
    borderColor: colors.bgCanvas,
    backgroundColor: colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C98A7E',
    shadowOpacity: 0.38,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fabPressed: {
    backgroundColor: colors.accentPrimaryHover,
    transform: [{ scale: 0.94 }],
  },
});
