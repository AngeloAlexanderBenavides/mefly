import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingCapsuleNav, FloatingCapsuleNavProps } from '../../src/components/FloatingCapsuleNav';
import { colors } from '../../src/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bgCanvas },
      }}
      tabBar={(props: FloatingCapsuleNavProps) => (
        <FloatingCapsuleNav state={props.state} navigation={props.navigation} />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="closet" />
      <Tabs.Screen name="looks" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
