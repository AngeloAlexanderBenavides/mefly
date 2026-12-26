import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fonts, radii } from '../../theme/tokens';

export type LooksSubTab = 'calendar' | 'ideas';

interface LooksSegmentedHeaderProps {
  activeTab: LooksSubTab;
  onChangeTab: (tab: LooksSubTab) => void;
}

export function LooksSegmentedHeader({
  activeTab,
  onChangeTab,
}: LooksSegmentedHeaderProps) {
  const webBlur =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View style={[styles.wrap, webBlur]}>
      <View style={styles.bar}>
        <Pressable
          style={[styles.btn, activeTab === 'calendar' && styles.btnActive]}
          onPress={() => onChangeTab('calendar')}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'calendar' }}
        >
          <Text style={[styles.text, activeTab === 'calendar' && styles.textActive]}>
            Calendario OOTD
          </Text>
        </Pressable>

        <Pressable
          style={[styles.btn, activeTab === 'ideas' && styles.btnActive]}
          onPress={() => onChangeTab('ideas')}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'ideas' }}
        >
          <Text style={[styles.text, activeTab === 'ideas' && styles.textActive]}>
            Guardados e Ideas
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: 'rgba(250, 248, 245, 0.94)',
    zIndex: 20,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.pill,
    padding: 4,
  },
  btn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnActive: {
    backgroundColor: colors.textPrimary,
    shadowColor: '#18181A',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  text: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  textActive: {
    color: colors.surfacePure,
  },
});
