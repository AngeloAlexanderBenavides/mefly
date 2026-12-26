import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../../src/theme/tokens';

function MeFlyTabBar({ state, navigation }: { state: { index: number; routes: Array<{ key: string; name: string }> }; navigation: { navigate: (name: string) => void } }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const items = [
    { name: 'index', label: 'Inicio', icon: 'home', iconOutline: 'home-outline' },
    { name: 'closet', label: 'Armario', icon: 'shirt', iconOutline: 'shirt-outline' },
    { name: '__plus__', label: '', icon: 'add', iconOutline: 'add' },
    { name: 'looks', label: 'Looks', icon: 'calendar', iconOutline: 'calendar-outline' },
    { name: 'profile', label: 'Perfil', icon: 'person', iconOutline: 'person-outline' },
  ] as const;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(10, insets.bottom) }]}>
      {items.map((item) => {
        if (item.name === '__plus__') {
          return (
            <View key="plus" style={styles.plusWrap}>
              <Pressable
                style={({ pressed }) => [styles.plusBtn, pressed && { transform: [{ scale: 0.92 }] }]}
                onPress={() => router.push('/upload')}
                accessibilityLabel="Subir foto de outfit"
              >
                <Ionicons name="add" size={28} color={colors.textInverse} />
              </Pressable>
            </View>
          );
        }

        const routeIndex = state.routes.findIndex((r) => r.name === item.name);
        const focused = state.index === routeIndex;

        return (
          <Pressable
            key={item.name}
            style={styles.tabBtn}
            onPress={() => navigation.navigate(item.name)}
          >
            <Ionicons
              name={(focused ? item.icon : item.iconOutline) as React.ComponentProps<typeof Ionicons>['name']}
              size={22}
              color={focused ? colors.textPrimary : colors.textSecondary}
            />
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props: { state: { index: number; routes: Array<{ key: string; name: string }> }; navigation: { navigate: (name: string) => void } }) => (
        <MeFlyTabBar state={props.state} navigation={props.navigation} />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="closet" />
      <Tabs.Screen name="looks" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(250, 248, 245, 0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 10.5,
    color: colors.textSecondary,
  },
  tabLabelActive: {
    color: colors.textPrimary,
  },
  plusWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
    shadowColor: '#18181A',
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
