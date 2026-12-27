import { useCallback } from 'react';
import { fetchWeather } from '../lib/api';
import { CITY_PRESETS } from '../lib/starterCloset';
import { supabase } from '../lib/supabase';
import { uploadAvatarForUser } from '../services/wardrobeStorageService';
import type { CityPreset, Profile, WeatherData } from '../types/models';

export interface ProfileIdentityPatch {
  firstName?: string;
  lastName?: string;
  archetype?: string;
  occupation?: string;
  dressCode?: string;
  contextTags?: string[];
  country?: string;
  city?: CityPreset;
  isPublicProfile?: boolean;
  reminderTime?: string;
  reminderEnabled?: boolean;
}

export interface UseProfileActionsParams {
  profile: Profile | null;
  setProfile: React.Dispatch<React.SetStateAction<Profile | null>>;
  setWeather: React.Dispatch<React.SetStateAction<WeatherData>>;
  setMood: React.Dispatch<React.SetStateAction<string>>;
  showMessage: (msg: string) => void;
}

export function useProfileActions({
  profile,
  setProfile,
  setWeather,
  setMood,
  showMessage,
}: UseProfileActionsParams) {
  const refreshWeather = useCallback(async () => {
    const city = profile?.city ?? CITY_PRESETS[0];
    const w = await fetchWeather(city);
    setWeather(w);
  }, [profile, setWeather]);

  const updateCity = useCallback(
    async (city: CityPreset) => {
      if (profile) {
        setProfile({ ...profile, city });
        if (!profile.isGuest && supabase) {
          await supabase
            .from('profiles')
            .update({ city_name: city.name, city_lat: city.lat, city_lon: city.lon })
            .eq('id', profile.id);
        }
      }
      const w = await fetchWeather(city);
      setWeather(w);
      showMessage(`Clima actualizado: ${city.name} (${w.current.temp_c}°C)`);
    },
    [profile, setProfile, setWeather, showMessage]
  );

  const toggleReminder = useCallback(async () => {
    if (!profile) return;
    const nextVal = !profile.reminderEnabled;
    setProfile({ ...profile, reminderEnabled: nextVal });
    if (!profile.isGuest && supabase) {
      await supabase
        .from('profiles')
        .update({ reminder_enabled: nextVal })
        .eq('id', profile.id);
    }
    showMessage(nextVal ? 'Recordatorio diario activado' : 'Recordatorio pausado');
  }, [profile, setProfile, showMessage]);

  const updateProfileIdentity = useCallback(
    async (patch: ProfileIdentityPatch) => {
      if (!profile) return;
      const nextFirst =
        patch.firstName !== undefined ? patch.firstName.trim() : profile.firstName;
      const nextLast =
        patch.lastName !== undefined ? patch.lastName.trim() : profile.lastName;
      const nextDisplay =
        patch.firstName !== undefined || patch.lastName !== undefined
          ? [nextFirst, nextLast].filter(Boolean).join(' ') ||
            nextFirst ||
            profile.displayName
          : profile.displayName;

      const updated: Profile = {
        ...profile,
        firstName: nextFirst || profile.firstName,
        lastName:
          patch.lastName !== undefined ? nextLast || undefined : profile.lastName,
        displayName: nextDisplay,
        archetype: patch.archetype ?? profile.archetype,
        occupation: patch.occupation ?? profile.occupation,
        dressCode: patch.dressCode ?? profile.dressCode,
        contextTags: patch.contextTags ?? profile.contextTags,
        country: patch.country ?? profile.country,
        city: patch.city ?? profile.city,
        isPublicProfile:
          patch.isPublicProfile !== undefined
            ? patch.isPublicProfile
            : (profile.isPublicProfile ?? true),
        reminderTime: patch.reminderTime ?? profile.reminderTime ?? '07:30',
        reminderEnabled:
          patch.reminderEnabled !== undefined
            ? patch.reminderEnabled
            : profile.reminderEnabled,
      };
      setProfile(updated);
      if (patch.archetype && patch.archetype !== profile.archetype) {
        setMood(patch.archetype);
      }

      if (!profile.isGuest && supabase) {
        const dbPatch: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };
        if (patch.firstName !== undefined) dbPatch.first_name = nextFirst || null;
        if (patch.lastName !== undefined) dbPatch.last_name = nextLast || null;
        if (patch.firstName !== undefined || patch.lastName !== undefined) {
          dbPatch.display_name = nextDisplay;
        }
        if (patch.archetype !== undefined) dbPatch.archetype = patch.archetype;
        if (patch.occupation !== undefined) dbPatch.occupation = patch.occupation;
        if (patch.dressCode !== undefined) dbPatch.dress_code = patch.dressCode;
        if (patch.contextTags !== undefined) dbPatch.context_tags = patch.contextTags;
        if (patch.country !== undefined) dbPatch.country = patch.country;
        if (patch.city !== undefined) {
          dbPatch.city_name = patch.city.name;
          dbPatch.city_lat = patch.city.lat;
          dbPatch.city_lon = patch.city.lon;
        }
        if (patch.isPublicProfile !== undefined) {
          dbPatch.is_public_profile = patch.isPublicProfile;
        }
        if (patch.reminderTime !== undefined) {
          dbPatch.reminder_time = patch.reminderTime;
        }
        if (patch.reminderEnabled !== undefined) {
          dbPatch.reminder_enabled = patch.reminderEnabled;
        }
        await supabase.from('profiles').update(dbPatch).eq('id', profile.id);
      }

      if (patch.city) {
        const w = await fetchWeather(patch.city);
        setWeather(w);
        showMessage(`Ciudad actualizada: ${patch.city.name} (${w.current.temp_c}°C)`);
      } else if (patch.reminderTime !== undefined) {
        showMessage(`Recordatorio guardado a las ${patch.reminderTime}`);
      } else if (patch.archetype !== undefined || patch.occupation !== undefined) {
        showMessage('Estilo y rutina actualizados');
      } else if (patch.isPublicProfile !== undefined) {
        showMessage(
          patch.isPublicProfile ? 'Perfil público activado' : 'Perfil ahora privado'
        );
      } else {
        showMessage('Cambios guardados');
      }
    },
    [profile, setProfile, setMood, setWeather, showMessage]
  );

  const updateAccountEmail = useCallback(
    async (newEmail: string): Promise<{ error?: string }> => {
      if (!profile || profile.isGuest || !supabase) {
        return { error: 'Inicia sesión para editar tu correo.' };
      }
      const trimmed = newEmail.trim().toLowerCase();
      if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return { error: 'Ingresa un correo electrónico válido.' };
      }
      if (trimmed === (profile.email || '').trim().toLowerCase()) {
        return {};
      }
      const { error } = await supabase.auth.updateUser({ email: trimmed });
      if (error) {
        return {
          error: error.message || 'No pudimos actualizar el correo. Intenta con otro.',
        };
      }
      showMessage('Revisa tu correo para confirmar el cambio');
      return {};
    },
    [profile, showMessage]
  );

  const updateProfileAvatar = useCallback(
    async (uri: string, base64?: string | null) => {
      if (!profile) return;
      const previewUrl = base64 ? `data:image/jpeg;base64,${base64}` : uri;
      setProfile((prev) => (prev ? { ...prev, avatarUrl: previewUrl } : prev));

      if (!profile.isGuest && supabase) {
        const uploaded = await uploadAvatarForUser(profile.id, previewUrl);
        if (uploaded) {
          await supabase
            .from('profiles')
            .update({
              avatar_path: uploaded.path,
              updated_at: new Date().toISOString(),
            })
            .eq('id', profile.id);
          setProfile((prev) =>
            prev
              ? {
                  ...prev,
                  avatarPath: uploaded.path,
                  avatarUrl: uploaded.signedUrl ?? previewUrl,
                }
              : prev
          );
        }
      }
      showMessage('Foto de perfil actualizada');
    },
    [profile, setProfile, showMessage]
  );

  return {
    refreshWeather,
    updateCity,
    toggleReminder,
    updateProfileIdentity,
    updateAccountEmail,
    updateProfileAvatar,
  };
}
