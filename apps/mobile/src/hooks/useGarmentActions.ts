import { useCallback } from 'react';
import { trackEvent } from '../lib/analytics';
import { supabase } from '../lib/supabase';
import { CATEGORY_TO_SLOT, isDbUuid } from '../services/localStorageService';
import { mapGarmentRow } from '../services/wardrobeRepository';
import {
  createWardrobeSignedUrl,
  removeWardrobeFile,
  uploadCutoutForUser,
} from '../services/wardrobeStorageService';
import type { EquippedMap, Garment, PhotoCandidate, Profile } from '../types/models';

export interface UseGarmentActionsParams {
  profile: Profile | null;
  garments: Garment[];
  mood: string;
  setGarments: React.Dispatch<React.SetStateAction<Garment[]>>;
  setEquipped: React.Dispatch<React.SetStateAction<EquippedMap>>;
  showMessage: (msg: string) => void;
}

export function useGarmentActions({
  profile,
  garments,
  mood,
  setGarments,
  setEquipped,
  showMessage,
}: UseGarmentActionsParams) {
  const addGarmentsFromPhoto = useCallback(
    async (
      photoUri: string,
      candidates: PhotoCandidate[],
      options?: { equipImmediately?: boolean }
    ) => {
      const picked = candidates.filter((c) => c.selected !== false);
      if (!picked.length) return 0;

      const equipAdded = (addedList: Garment[]) => {
        if (!options?.equipImmediately) return;
        setEquipped((prev) => {
          const next = { ...prev };
          addedList.forEach((g) => {
            if (g.slot === 'dress') {
              next.torso = null;
              next.legs = null;
            } else if (g.slot === 'torso' || g.slot === 'legs') {
              next.dress = null;
            }
            next[g.slot] = g.id;
          });
          return next;
        });
      };

      if (profile && !profile.isGuest && supabase) {
        // Upload only individual transparent cutouts — never the full-body photo
        const storagePaths = await Promise.all(
          picked.map((c, idx) => uploadCutoutForUser(profile.id, c.cutout_data_url, idx))
        );

        const rows = picked.map((c, idx) => ({
          user_id: profile.id,
          name: c.name,
          category: c.category,
          slot: c.slot,
          color: c.color,
          color_hex: c.color_hex,
          svg_key: c.svg_key,
          storage_path: storagePaths[idx],
          source: 'photo',
          warmth_level: c.warmth_level ?? 2,
          style_tags: c.style_tags ?? [mood],
          wear_count: 1,
          is_favorite: false,
          laundry_status: 'clean',
          season: 'all',
        }));

        const { data: inserted } = await supabase.from('garments').insert(rows).select('*');
        if (inserted && inserted.length > 0) {
          const added: Garment[] = await Promise.all(
            inserted.map(async (r: Record<string, any>, idx: number) => {
              const signedUrl = await createWardrobeSignedUrl(r.storage_path, 3600);
              return mapGarmentRow(r, signedUrl ?? picked[idx]?.cutout_data_url ?? null);
            })
          );
          setGarments((prev) => [...added, ...prev]);
          equipAdded(added);
          void trackEvent(
            'garment_uploaded',
            { count: added.length, storage: 'supabase_cutouts' },
            profile.id
          );
          showMessage(`+${added.length} prendas guardadas en tu clóset privado`);
          return added.length;
        }
      }

      const addedLocal: Garment[] = picked.map((c, idx) => ({
        id: `ph-${Date.now()}-${idx}`,
        name: c.name,
        category: c.category,
        slot: c.slot,
        color: c.color,
        colorHex: c.color_hex,
        svgKey: c.svg_key,
        source: 'photo',
        warmthLevel: c.warmth_level ?? 2,
        styleTags: c.style_tags ?? [mood],
        wearCount: 1,
        isFavorite: false,
        laundryStatus: 'clean',
        season: 'all',
        imageUrl: c.cutout_data_url ?? photoUri,
      }));
      setGarments((prev) => [...addedLocal, ...prev]);
      equipAdded(addedLocal);
      void trackEvent('garment_uploaded', { count: addedLocal.length, storage: 'local' }, profile?.id);

      if (options?.equipImmediately) {
        showMessage(
          `+${addedLocal.length} prenda${addedLocal.length > 1 ? 's' : ''} colgada${addedLocal.length > 1 ? 's' : ''} en tu Clóset`
        );
        return addedLocal.length;
      }

      showMessage(`+${addedLocal.length} prendas añadidas al armario`);
      return addedLocal.length;
    },
    [profile, mood, setGarments, setEquipped, showMessage]
  );

  const updateGarment = useCallback(
    async (id: string, patch: Partial<Garment>) => {
      const derivedSlot =
        patch.category && !patch.slot ? CATEGORY_TO_SLOT[patch.category] : patch.slot;
      const normalizedPatch: Partial<Garment> = {
        ...patch,
        ...(derivedSlot ? { slot: derivedSlot } : {}),
      };

      setGarments((prev) =>
        prev.map((g) => (g.id === id ? { ...g, ...normalizedPatch } : g))
      );

      if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
        const dbPatch: Record<string, unknown> = {};
        if (normalizedPatch.name !== undefined) dbPatch.name = normalizedPatch.name;
        if (normalizedPatch.category !== undefined) dbPatch.category = normalizedPatch.category;
        if (normalizedPatch.slot !== undefined) dbPatch.slot = normalizedPatch.slot;
        if (normalizedPatch.color !== undefined) dbPatch.color = normalizedPatch.color;
        if (normalizedPatch.colorHex !== undefined) dbPatch.color_hex = normalizedPatch.colorHex;
        if (normalizedPatch.warmthLevel !== undefined) dbPatch.warmth_level = normalizedPatch.warmthLevel;
        if (normalizedPatch.isFavorite !== undefined) dbPatch.is_favorite = normalizedPatch.isFavorite;
        if (normalizedPatch.laundryStatus !== undefined) dbPatch.laundry_status = normalizedPatch.laundryStatus;
        if (normalizedPatch.season !== undefined) dbPatch.season = normalizedPatch.season;
        if (normalizedPatch.brand !== undefined) dbPatch.brand = normalizedPatch.brand || null;
        if (normalizedPatch.notes !== undefined) dbPatch.notes = normalizedPatch.notes || null;
        if (normalizedPatch.wearCount !== undefined) dbPatch.wear_count = normalizedPatch.wearCount;
        if (Object.keys(dbPatch).length > 0) {
          await supabase.from('garments').update(dbPatch).eq('id', id);
        }
      }
      showMessage('Cambios guardados');
    },
    [profile, setGarments, showMessage]
  );

  const logGarmentWear = useCallback(
    async (id: string) => {
      const current = garments.find((g) => g.id === id);
      if (!current) return;
      const nextCount = (current.wearCount ?? 0) + 1;
      setGarments((prev) =>
        prev.map((g) => (g.id === id ? { ...g, wearCount: nextCount } : g))
      );
      if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
        await supabase.from('garments').update({ wear_count: nextCount }).eq('id', id);
      }
      showMessage('Uso registrado');
    },
    [garments, profile, setGarments, showMessage]
  );

  const deleteGarment = useCallback(
    async (id: string) => {
      const target = garments.find((g) => g.id === id);
      setGarments((prev) => prev.filter((g) => g.id !== id));
      setEquipped((prev) => {
        const next = { ...prev };
        (Object.keys(next) as Array<keyof EquippedMap>).forEach((slot) => {
          if (next[slot] === id) next[slot] = null;
        });
        return next;
      });
      if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
        if (target?.storagePath) {
          await removeWardrobeFile(target.storagePath);
        }
        await supabase.from('garments').delete().eq('id', id);
      }
      showMessage('Prenda eliminada');
    },
    [garments, profile, setGarments, setEquipped, showMessage]
  );

  const toggleFavoriteGarment = useCallback(
    (id: string) => {
      const target = garments.find((g) => g.id === id);
      if (!target) return;
      const nextFav = !target.isFavorite;
      setGarments((prev) =>
        prev.map((g) => (g.id === id ? { ...g, isFavorite: nextFav } : g))
      );
      if (profile && !profile.isGuest && supabase && isDbUuid(id)) {
        void supabase.from('garments').update({ is_favorite: nextFav }).eq('id', id);
      }
      showMessage(nextFav ? `${target.name} en favoritos` : 'Quitado de favoritos');
    },
    [garments, profile, setGarments, showMessage]
  );

  return {
    addGarmentsFromPhoto,
    updateGarment,
    logGarmentWear,
    deleteGarment,
    toggleFavoriteGarment,
  };
}
