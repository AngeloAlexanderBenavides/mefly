import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { writeHomeTourState } from '../../src/components/HomeSpotlightTour';
import { EditAccountSheet } from '../../src/components/profile/EditAccountSheet';
import { EditCitySheet } from '../../src/components/profile/EditCitySheet';
import { EditReminderTimeSheet } from '../../src/components/profile/EditReminderTimeSheet';
import { EditStyleRoutineSheet } from '../../src/components/profile/EditStyleRoutineSheet';
import { PrivacyTermsSheet } from '../../src/components/profile/PrivacyTermsSheet';
import { ProfileIdentityCard } from '../../src/components/profile/ProfileIdentityCard';
import { ProfileSettingsTab } from '../../src/components/profile/ProfileSettingsTab';
import { ProfileShareModal } from '../../src/components/profile/ProfileShareModal';
import { ProfileShowcaseTab } from '../../src/components/profile/ProfileShowcaseTab';
import { useApp } from '../../src/context/AppContext';
import { colors, fonts, radii } from '../../src/theme/tokens';

type ProfileTab = 'showcase' | 'settings';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    profile,
    garments,
    outfits,
    wearLogs,
    loggedDays,
    tryOutfitOnAvatar,
    toggleReminder,
    updateProfileIdentity,
    updateProfileAvatar,
    updateAccountEmail,
    signOut,
    showMessage,
  } = useApp();

  const [activeTab, setActiveTab] = useState<ProfileTab>('showcase');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [shareOpen, setShareOpen] = useState(false);
  const [styleSheetOpen, setStyleSheetOpen] = useState(false);
  const [citySheetOpen, setCitySheetOpen] = useState(false);
  const [reminderSheetOpen, setReminderSheetOpen] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [privacySheetOpen, setPrivacySheetOpen] = useState(false);

  if (!profile) return null;

  const ootdDaysCount =
    loggedDays.length > 0 ? loggedDays.length : Object.keys(wearLogs).length;

  const handlePickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showMessage('Necesitamos permiso para abrir tus fotos');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.72,
        base64: true,
      });
      if (res.canceled || !res.assets[0]) return;
      setUploadingAvatar(true);
      try {
        await updateProfileAvatar(res.assets[0].uri, res.assets[0].base64);
      } finally {
        setUploadingAvatar(false);
      }
    } catch {
      showMessage('No se pudo cargar la foto seleccionada');
    }
  };

  const handleSelectOutfit = (outfitId: string) => {
    tryOutfitOnAvatar(outfitId);
    router.push('/(tabs)');
  };

  const blurActiveWeb = () => {
    if (
      Platform.OS === 'web' &&
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
  };

  const handleOpenGuide = async () => {
    blurActiveWeb();
    await writeHomeTourState({ status: 'replay', step: 0 });
    router.navigate('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topbar}>
        <Text style={styles.title}>Perfil</Text>
        <View style={styles.topbarActions}>
          <Pressable
            style={styles.iconBtn}
            onPress={() => setShareOpen(true)}
            accessibilityLabel="Compartir perfil"
            accessibilityRole="button"
          >
            <Ionicons name="share-outline" size={18} color={colors.textPrimary} />
          </Pressable>
          <Pressable
            style={[
              styles.iconBtn,
              activeTab === 'settings' && styles.iconBtnActive,
            ]}
            onPress={() =>
              setActiveTab((prev) =>
                prev === 'settings' ? 'showcase' : 'settings'
              )
            }
            accessibilityLabel="Configuración"
            accessibilityRole="button"
          >
            <Ionicons
              name="settings-outline"
              size={18}
              color={
                activeTab === 'settings'
                  ? colors.accentPrimaryHover
                  : colors.textPrimary
              }
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <ProfileIdentityCard
          profile={profile}
          garmentCount={garments.length}
          outfitCount={outfits.length}
          ootdDaysCount={ootdDaysCount}
          uploadingAvatar={uploadingAvatar}
          onPickAvatar={() => void handlePickAvatar()}
          onPressShare={() => setShareOpen(true)}
          onPressEdit={() => setAccountSheetOpen(true)}
        />

        {/* Editorial 2-tab pill switcher */}
        <View style={styles.subtabs} accessibilityRole="tablist">
          <Pressable
            style={[
              styles.subtab,
              activeTab === 'showcase' && styles.subtabActive,
            ]}
            onPress={() => setActiveTab('showcase')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'showcase' }}
          >
            <Text
              style={[
                styles.subtabText,
                activeTab === 'showcase' && styles.subtabTextActive,
              ]}
            >
              Vitrina de looks
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.subtab,
              activeTab === 'settings' && styles.subtabActive,
            ]}
            onPress={() => setActiveTab('settings')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'settings' }}
          >
            <Text
              style={[
                styles.subtabText,
                activeTab === 'settings' && styles.subtabTextActive,
              ]}
            >
              Configuración
            </Text>
          </Pressable>
        </View>

        {activeTab === 'showcase' ? (
          <ProfileShowcaseTab
            outfits={outfits}
            garments={garments}
            onSelectOutfit={handleSelectOutfit}
            onCreateLook={() => router.push('/(tabs)')}
            onOpenStoryCard={() => router.push('/share')}
          />
        ) : (
          <ProfileSettingsTab
            profile={profile}
            onEditStyleRoutine={() => setStyleSheetOpen(true)}
            onEditCity={() => setCitySheetOpen(true)}
            onEditReminderTime={() => setReminderSheetOpen(true)}
            onToggleReminder={() => void toggleReminder()}
            onTogglePublicProfile={() =>
              void updateProfileIdentity({
                isPublicProfile: profile.isPublicProfile === false,
              })
            }
            onEditAccount={() => setAccountSheetOpen(true)}
            onOpenPrivacy={() => setPrivacySheetOpen(true)}
            onOpenGuide={() => void handleOpenGuide()}
            onSignIn={() => router.push('/auth')}
            onSignOut={() => void signOut()}
          />
        )}
      </ScrollView>

      <ProfileShareModal
        visible={shareOpen}
        profile={profile}
        featuredOutfit={outfits[0] ?? null}
        garments={garments}
        garmentCount={garments.length}
        outfitCount={outfits.length}
        onClose={() => setShareOpen(false)}
        onOpenPublicPreview={(slug) => {
          setShareOpen(false);
          router.push(`/u/${slug}`);
        }}
        onOpenStoryStudio={() => {
          setShareOpen(false);
          router.push('/share');
        }}
        onGoSignIn={() => router.push('/auth')}
        onNotify={showMessage}
      />

      <EditStyleRoutineSheet
        visible={styleSheetOpen}
        initialArchetype={profile.archetype}
        initialOccupation={profile.occupation}
        onClose={() => setStyleSheetOpen(false)}
        onSave={async (patch) => {
          await updateProfileIdentity(patch);
        }}
      />

      <EditCitySheet
        visible={citySheetOpen}
        initialCountryName={profile.country}
        initialCity={profile.city}
        onClose={() => setCitySheetOpen(false)}
        onSave={async (country, city) => {
          await updateProfileIdentity({ country, city });
        }}
      />

      <EditReminderTimeSheet
        visible={reminderSheetOpen}
        initialTime={profile.reminderTime || '07:30'}
        enabled={Boolean(profile.reminderEnabled)}
        onClose={() => setReminderSheetOpen(false)}
        onSave={async (reminderTime, reminderEnabled) => {
          await updateProfileIdentity({ reminderTime, reminderEnabled });
        }}
      />

      <EditAccountSheet
        visible={accountSheetOpen}
        profile={profile}
        onClose={() => setAccountSheetOpen(false)}
        onPickAvatar={() => void handlePickAvatar()}
        onSaveNames={async (firstName, lastName) => {
          await updateProfileIdentity({ firstName, lastName });
        }}
        onUpdateEmail={updateAccountEmail}
        onGoSignIn={() => router.push('/auth')}
      />

      <PrivacyTermsSheet
        visible={privacySheetOpen}
        onClose={() => setPrivacySheetOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  topbar: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.editorial,
    fontSize: 28,
    color: colors.textPrimary,
  },
  topbarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfacePure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: {
    borderColor: colors.accentPrimary,
    backgroundColor: '#F3E5E1',
  },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 112,
    gap: 14,
  },
  subtabs: {
    flexDirection: 'row',
    backgroundColor: colors.bgSurface,
    padding: 4,
    borderRadius: radii.pill,
  },
  subtab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  subtabActive: {
    backgroundColor: colors.surfacePure,
    shadowColor: '#18181A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  subtabText: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  subtabTextActive: {
    color: colors.textPrimary,
  },
});
