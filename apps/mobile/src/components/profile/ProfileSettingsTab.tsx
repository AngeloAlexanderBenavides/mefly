import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme/tokens';
import type { Profile } from '../../types/models';
import { formatReminderTime } from './EditReminderTimeSheet';

interface EditorialSwitchProps {
  value: boolean;
  onToggle: () => void;
  accessibilityLabel: string;
}

function EditorialSwitch({
  value,
  onToggle,
  accessibilityLabel,
}: EditorialSwitchProps) {
  return (
    <Pressable
      style={[styles.switchTrack, value && styles.switchTrackOn]}
      onPress={onToggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
    >
      <View style={[styles.switchThumb, value && styles.switchThumbOn]} />
    </Pressable>
  );
}

interface ProfileSettingsTabProps {
  profile: Profile;
  onEditStyleRoutine: () => void;
  onEditCity: () => void;
  onEditReminderTime: () => void;
  onToggleReminder: () => void;
  onTogglePublicProfile: () => void;
  onEditAccount: () => void;
  onOpenPrivacy: () => void;
  onOpenGuide: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function ProfileSettingsTab({
  profile,
  onEditStyleRoutine,
  onEditCity,
  onEditReminderTime,
  onToggleReminder,
  onTogglePublicProfile,
  onEditAccount,
  onOpenPrivacy,
  onOpenGuide,
  onSignIn,
  onSignOut,
}: ProfileSettingsTabProps) {
  const isPublic = profile.isPublicProfile !== false;
  const formattedTime = formatReminderTime(profile.reminderTime);

  return (
    <View style={styles.root}>
      {/* Group 1: Closet preferences */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>PREFERENCIAS DE CLÓSET</Text>
        <View style={styles.card}>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={onEditStyleRoutine}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Estilo y rutina</Text>
              <Text style={styles.rowDesc}>Tu vibra principal y día a día</Text>
            </View>
            <Text style={styles.rowValue}>
              {`${profile.archetype || 'Casual Chic'} ›`}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={onEditCity}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Ciudad y clima</Text>
              <Text style={styles.rowDesc}>Para ajustar tus capas cada mañana</Text>
            </View>
            <Text style={styles.rowValue}>{`${profile.city.name} ›`}</Text>
          </Pressable>

          <View style={[styles.row, styles.rowLast]}>
            <Pressable
              style={{ flex: 1, paddingRight: 10 }}
              onPress={onEditReminderTime}
              accessibilityRole="button"
              accessibilityLabel="Cambiar hora del recordatorio"
            >
              <Text style={styles.rowTitle}>Recordatorio de mañana</Text>
              <Text style={styles.rowDesc}>
                {`Sugerencia diaria a las ${formattedTime} · Toca para cambiar ›`}
              </Text>
            </Pressable>
            <EditorialSwitch
              value={Boolean(profile.reminderEnabled)}
              onToggle={onToggleReminder}
              accessibilityLabel="Recordatorio de mañana"
            />
          </View>
        </View>
      </View>

      {/* Group 2: Community & privacy */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>COMUNIDAD Y PRIVACIDAD</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.rowTitle}>Perfil público en comunidad</Text>
              <Text style={styles.rowDesc}>
                Permite que otros vean tu vitrina de looks
              </Text>
            </View>
            <EditorialSwitch
              value={isPublic}
              onToggle={onTogglePublicProfile}
              accessibilityLabel="Perfil público en comunidad"
            />
          </View>

          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={onEditAccount}
          >
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.rowTitle}>Cuenta y correo</Text>
              <Text style={styles.rowDesc} numberOfLines={1}>
                {!profile.isGuest && profile.email
                  ? profile.email
                  : 'Sincroniza tu clóset en todos tus dispositivos'}
              </Text>
            </View>
            <Text style={styles.rowValue}>
              {profile.isGuest ? 'Entrar ›' : 'Editar ›'}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.row,
              styles.rowLast,
              pressed && styles.rowPressed,
            ]}
            onPress={onOpenPrivacy}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Términos y privacidad</Text>
              <Text style={styles.rowDesc}>Uso de fotos y datos personales</Text>
            </View>
            <Text style={styles.rowValue}>Ver ›</Text>
          </Pressable>
        </View>
      </View>

      {/* Group 3: Guide & session */}
      <View style={styles.group}>
        <View style={styles.card}>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={onOpenGuide}
          >
            <Text style={styles.rowTitle}>Ver guía rápida de me Fly</Text>
            <Text style={styles.rowValue}>Abrir ›</Text>
          </Pressable>

          {profile.isGuest ? (
            <Pressable
              style={({ pressed }) => [
                styles.row,
                styles.rowLast,
                pressed && styles.rowPressed,
              ]}
              onPress={onSignIn}
            >
              <Text style={[styles.rowTitle, styles.accentAction]}>
                Iniciar sesión o crear cuenta
              </Text>
              <Text style={styles.rowValue}>Continuar ›</Text>
            </Pressable>
          ) : (
            <Pressable
              style={({ pressed }) => [
                styles.row,
                styles.rowLast,
                pressed && styles.rowPressed,
              ]}
              onPress={onSignOut}
            >
              <Text style={[styles.rowTitle, styles.accentAction]}>
                Cerrar sesión
              </Text>
              <Text style={styles.rowValue}>Salir ›</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  group: {
    gap: 6,
  },
  groupLabel: {
    fontFamily: fonts.uiBold,
    fontSize: 10.5,
    letterSpacing: 1.4,
    color: colors.textSecondary,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: colors.surfacePure,
    borderWidth: 1,
    borderColor: 'rgba(216, 204, 188, 0.72)',
    borderRadius: 18,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 204, 188, 0.42)',
    gap: 8,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowPressed: {
    backgroundColor: 'rgba(242, 237, 230, 0.65)',
  },
  rowTitle: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 13.5,
    color: colors.textPrimary,
  },
  rowDesc: {
    fontFamily: fonts.ui,
    fontSize: 11.5,
    color: colors.textSecondary,
    marginTop: 1,
  },
  rowValue: {
    fontFamily: fonts.uiSemiBold,
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  accentAction: {
    color: colors.accentPrimaryHover,
  },
  switchTrack: {
    width: 42,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.borderSubtle,
    padding: 3,
    justifyContent: 'center',
    flexShrink: 0,
  },
  switchTrackOn: {
    backgroundColor: colors.accentPrimary,
  },
  switchThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.surfacePure,
    transform: [{ translateX: 0 }],
  },
  switchThumbOn: {
    transform: [{ translateX: 18 }],
  },
});
