import { useCallback } from 'react';
import { trackEvent } from '../lib/analytics';
import { fetchDailyRecommendation } from '../lib/api';
import { toIsoDate } from '../lib/formatters';
import { EMPTY_EQUIPPED, MOOD_EQUIPPED_KEYS } from '../lib/starterCloset';
import { supabase } from '../lib/supabase';
import { equippedFromKeys } from '../services/localStorageService';
import type {
  EquippedMap,
  Garment,
  GarmentSlot,
  Outfit,
  Profile,
  SwipeLane,
  WeatherData,
} from '../types/models';

export interface UseClosetActionsParams {
  profile: Profile | null;
  garments: Garment[];
  outfits: Outfit[];
  wearLogs: Record<string, string>;
  loggedDays: string[];
  equipped: EquippedMap;
  lockedSlots: Set<string>;
  mood: string;
  weather: WeatherData;
  setOutfits: React.Dispatch<React.SetStateAction<Outfit[]>>;
  setWearLogs: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setLoggedDays: React.Dispatch<React.SetStateAction<string[]>>;
  setEquipped: React.Dispatch<React.SetStateAction<EquippedMap>>;
  setLockedSlots: React.Dispatch<React.SetStateAction<Set<string>>>;
  setMood: React.Dispatch<React.SetStateAction<string>>;
  showMessage: (msg: string) => void;
}

const LANE_LABELS: Record<SwipeLane, string> = {
  outer: 'Abrigo',
  torso: 'Top',
  legs: 'Inferior',
  shoes: 'Calzado',
  bag: 'Bolso',
};

export function useClosetActions({
  profile,
  garments,
  outfits,
  wearLogs,
  loggedDays,
  equipped,
  lockedSlots,
  mood,
  weather,
  setOutfits,
  setWearLogs,
  setLoggedDays,
  setEquipped,
  setLockedSlots,
  setMood,
  showMessage,
}: UseClosetActionsParams) {
  const applyMood = useCallback(
    (nextMood: string) => {
      setMood(nextMood);
      const presetKeys = MOOD_EQUIPPED_KEYS[nextMood] ?? MOOD_EQUIPPED_KEYS['Casual Chic'];
      const nextMap = equippedFromKeys(garments, presetKeys);
      setEquipped((prev) => {
        const merged: EquippedMap = { ...nextMap };
        lockedSlots.forEach((lane) => {
          if (lane === 'torso') {
            merged.torso = prev.torso;
            merged.dress = prev.dress;
          } else {
            merged[lane as GarmentSlot] = prev[lane as GarmentSlot];
          }
        });
        return merged;
      });
    },
    [garments, lockedSlots, setMood, setEquipped]
  );

  const stepLane = useCallback(
    (lane: SwipeLane, dir: -1 | 1) => {
      if (lockedSlots.has(lane)) {
        showMessage('Prenda fijada — desbloquéala abajo');
        return;
      }

      const options: Array<string | null> =
        lane === 'outer' || lane === 'bag'
          ? [null, ...garments.filter((g) => g.slot === lane).map((g) => g.id)]
          : lane === 'torso'
            ? garments.filter((g) => g.slot === 'torso' || g.slot === 'dress').map((g) => g.id)
            : garments.filter((g) => g.slot === lane).map((g) => g.id);

      if (options.length === 0) return;

      setEquipped((prev) => {
        const current = lane === 'torso' ? (prev.dress ?? prev.torso) : prev[lane];
        let idx = options.indexOf(current);
        if (idx === -1) idx = 0;
        const nextId = options[(idx + dir + options.length) % options.length];
        const next = { ...prev };

        if (lane === 'outer' || lane === 'bag') {
          next[lane] = nextId;
        } else if (lane === 'torso') {
          const picked = nextId ? garments.find((g) => g.id === nextId) : null;
          if (picked?.slot === 'dress') {
            next.dress = nextId;
            next.torso = null;
            next.legs = null;
          } else {
            next.dress = null;
            next.torso = nextId;
            if (!next.legs) {
              next.legs = garments.find((g) => g.slot === 'legs')?.id ?? null;
            }
          }
        } else {
          if (lane === 'legs' && next.dress) {
            next.dress = null;
            next.torso = garments.find((g) => g.slot === 'torso')?.id ?? null;
          }
          next[lane] = nextId;
        }

        const chosen = nextId ? garments.find((g) => g.id === nextId) : null;
        const emptyLabel = lane === 'bag' ? 'Sin bolso' : 'Sin capa';
        showMessage(
          chosen
            ? `${LANE_LABELS[lane]}: ${chosen.name}`
            : `${LANE_LABELS[lane]}: ${emptyLabel}`
        );
        return next;
      });
    },
    [garments, lockedSlots, setEquipped, showMessage]
  );

  const equipGarment = useCallback(
    (garmentId: string) => {
      const g = garments.find((x) => x.id === garmentId);
      if (!g) return;
      setEquipped((prev) => {
        const next = { ...prev };
        if (g.slot === 'dress') {
          next.torso = null;
          next.legs = null;
        } else if (g.slot === 'torso' || g.slot === 'legs') {
          next.dress = null;
        }
        next[g.slot] = g.id;
        return next;
      });
      showMessage(`${g.name} puesto en tu Clóset`);
    },
    [garments, setEquipped, showMessage]
  );

  const toggleAccessory = useCallback(
    (slot: 'bag' | 'glasses') => {
      const first = garments.find((g) => g.slot === slot);
      if (!first) return;
      setEquipped((prev) => ({
        ...prev,
        [slot]: prev[slot] ? null : first.id,
      }));
    },
    [garments, setEquipped]
  );

  const toggleLock = useCallback(
    (lane: SwipeLane) => {
      setLockedSlots((prev) => {
        const next = new Set(prev);
        if (next.has(lane)) {
          next.delete(lane);
          showMessage('Prenda desbloqueada');
        } else {
          next.add(lane);
          showMessage('Prenda fijada');
        }
        return next;
      });
    },
    [setLockedSlots, showMessage]
  );

  const shuffleRecommendation = useCallback(async () => {
    const remote = await fetchDailyRecommendation({
      garments,
      mood,
      weather,
      lockedSlots: Array.from(lockedSlots),
      currentEquipped: equipped,
    });

    if (remote?.equipped) {
      setEquipped(remote.equipped);
      showMessage(remote.reason || 'Nueva combinación sugerida');
      return;
    }

    const pick = (slot: GarmentSlot) => {
      const pool = garments.filter((g) => g.slot === slot);
      if (!pool.length) return null;
      return pool[Math.floor(Math.random() * pool.length)].id;
    };
    setEquipped((prev) => {
      const next = { ...prev };
      const torsoL = lockedSlots.has('torso');
      const legsL = lockedSlots.has('legs');
      const useDress =
        !torsoL &&
        !legsL &&
        !weather.flags.rain_risk &&
        garments.some((g) => g.slot === 'dress') &&
        Math.random() < 0.25;
      if (useDress) {
        next.dress = pick('dress');
        next.torso = null;
        next.legs = null;
      } else {
        if (!torsoL) {
          next.dress = null;
          next.torso = pick('torso');
        }
        if (!legsL && !next.dress) {
          next.legs = pick('legs');
        }
      }
      if (!lockedSlots.has('outer')) {
        const getsColdIndoors = Boolean(
          profile?.contextTags?.includes('Paso frío en interiores')
        );
        const outerChance = getsColdIndoors ? 0.85 : 0.55;
        next.outer =
          weather.flags.needs_outerwear || Math.random() < outerChance ? pick('outer') : null;
      }
      if (!lockedSlots.has('shoes')) {
        next.shoes = pick('shoes');
      }
      if (!lockedSlots.has('bag')) {
        next.bag = Math.random() < 0.72 ? pick('bag') : null;
      }
      return next;
    });
    showMessage(
      lockedSlots.size
        ? `Mezclado respetando ${lockedSlots.size} fijada(s)`
        : 'Nueva combinación sugerida'
    );
  }, [garments, mood, weather, lockedSlots, equipped, profile, setEquipped, showMessage]);

  const saveTodayOutfit = useCallback(
    async (title?: string) => {
      const itemIds = Object.values(equipped).filter((v): v is string => Boolean(v));
      if (!itemIds.length) {
        showMessage('Equipa al menos 1 prenda');
        return;
      }
      const todayIso = toIsoDate();
      const outfitTitle = title ?? `Hoy · ${mood}`;

      if (profile && !profile.isGuest && supabase) {
        const { data: created, error } = await supabase
          .from('outfits')
          .insert({
            user_id: profile.id,
            title: outfitTitle,
            style_label: mood,
            kind: 'ootd',
            is_favorite: true,
            weather_temp_c: weather.current.temp_c,
            weather_condition: weather.current.condition,
          })
          .select('*')
          .single();

        if (error || !created) {
          showMessage('No se pudo guardar el look');
          return;
        }
        const joins = itemIds.map((gid, idx) => ({
          outfit_id: created.id,
          garment_id: gid,
          user_id: profile.id,
          layer_order: (idx + 1) * 10,
        }));
        await supabase.from('outfit_garments').insert(joins);
        await supabase.from('wear_logs').upsert(
          { user_id: profile.id, outfit_id: created.id, worn_on: todayIso },
          { onConflict: 'user_id,worn_on' }
        );

        const newOutfit: Outfit = {
          id: created.id,
          title: created.title,
          styleLabel: created.style_label,
          kind: created.kind,
          isFavorite: true,
          itemIds,
          weatherTempC: weather.current.temp_c,
          weatherCondition: weather.current.condition,
        };
        setOutfits((prev) => [newOutfit, ...prev]);
        setWearLogs((prev) => ({ ...prev, [todayIso]: created.id }));
        void trackEvent('ootd_logged', { date: todayIso, style: mood, source: 'home' }, profile.id);
        showMessage('Guardado como tu look de hoy');
        return;
      }

      const newOutfit: Outfit = {
        id: `local-o-${Date.now()}`,
        title: outfitTitle,
        styleLabel: mood,
        kind: 'ootd',
        isFavorite: true,
        itemIds,
        weatherTempC: weather.current.temp_c,
        weatherCondition: weather.current.condition,
      };
      setOutfits((prev) => [newOutfit, ...prev]);
      setWearLogs((prev) => ({ ...prev, [todayIso]: newOutfit.id }));
      void trackEvent('ootd_logged', { date: todayIso, style: mood, source: 'home' }, profile?.id);
      showMessage('Guardado como tu look de hoy');
    },
    [equipped, mood, profile, weather, setOutfits, setWearLogs, showMessage]
  );

  const toggleFavoriteOutfit = useCallback(
    async (outfitId: string) => {
      const target = outfits.find((o) => o.id === outfitId);
      if (!target) return;
      const nextFav = !target.isFavorite;
      setOutfits((prev) =>
        prev.map((o) => (o.id === outfitId ? { ...o, isFavorite: nextFav } : o))
      );
      if (profile && !profile.isGuest && supabase) {
        await supabase.from('outfits').update({ is_favorite: nextFav }).eq('id', outfitId);
      }
      showMessage(nextFav ? 'Guardado en favoritos' : 'Quitado de favoritos');
    },
    [outfits, profile, setOutfits, showMessage]
  );

  const tryOutfitOnAvatar = useCallback(
    (outfitId: string) => {
      const o = outfits.find((x) => x.id === outfitId);
      if (!o) return;
      const next: EquippedMap = { ...EMPTY_EQUIPPED };
      o.itemIds.forEach((id) => {
        const g = garments.find((x) => x.id === id);
        if (g) next[g.slot] = g.id;
      });
      setLockedSlots(new Set());
      setEquipped(next);
      setMood(o.styleLabel || 'Casual Chic');
      showMessage(`“${o.title}” colgado en tu Clóset`);
    },
    [outfits, garments, setLockedSlots, setEquipped, setMood, showMessage]
  );

  const assignOutfitToDay = useCallback(
    async (dateIso: string, outfitId: string) => {
      setWearLogs((prev) => ({ ...prev, [dateIso]: outfitId }));
      if (profile && !profile.isGuest && supabase) {
        await supabase.from('wear_logs').upsert(
          { user_id: profile.id, outfit_id: outfitId, worn_on: dateIso },
          { onConflict: 'user_id,worn_on' }
        );
      }
      const o = outfits.find((x) => x.id === outfitId);
      showMessage(o ? `Asignado “${o.title}”` : 'Look asignado');
    },
    [profile, outfits, setWearLogs, showMessage]
  );

  const toggleDayLogged = useCallback(
    async (dateIso: string, outfitId: string) => {
      const todayIso = toIsoDate();
      if (dateIso > todayIso) {
        const hadPlan = Boolean(wearLogs[dateIso]);
        if (hadPlan) {
          setWearLogs((prev) => {
            const next = { ...prev };
            delete next[dateIso];
            return next;
          });
          showMessage('Plan quitado');
        } else {
          setWearLogs((prev) => ({ ...prev, [dateIso]: outfitId }));
          if (profile && !profile.isGuest && supabase) {
            await supabase.from('wear_logs').upsert(
              { user_id: profile.id, outfit_id: outfitId, worn_on: dateIso },
              { onConflict: 'user_id,worn_on' }
            );
          }
          showMessage('Look planeado en tu calendario');
        }
        return;
      }

      const wasLogged = loggedDays.includes(dateIso);
      if (wasLogged) {
        setLoggedDays((prev) => prev.filter((d) => d !== dateIso));
        showMessage('Registro desmarcado');
      } else {
        setLoggedDays((prev) => (prev.includes(dateIso) ? prev : [...prev, dateIso]));
        setWearLogs((prev) => ({ ...prev, [dateIso]: outfitId }));
        if (profile && !profile.isGuest && supabase) {
          await supabase.from('wear_logs').upsert(
            { user_id: profile.id, outfit_id: outfitId, worn_on: dateIso },
            { onConflict: 'user_id,worn_on' }
          );
        }
        showMessage('Look registrado. Tu tarjeta está lista');
        void trackEvent(
          'ootd_logged',
          { date: dateIso, outfit_id: outfitId, source: 'calendar' },
          profile?.id
        );
      }
    },
    [wearLogs, loggedDays, profile, setWearLogs, setLoggedDays, showMessage]
  );

  return {
    applyMood,
    stepLane,
    equipGarment,
    toggleAccessory,
    toggleLock,
    shuffleRecommendation,
    saveTodayOutfit,
    toggleFavoriteOutfit,
    tryOutfitOnAvatar,
    assignOutfitToDay,
    toggleDayLogged,
  };
}
