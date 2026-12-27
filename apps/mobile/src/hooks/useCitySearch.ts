import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CitySearchResult,
  CountryLocation,
  DetectedLocation,
  detectUserLocation,
  findOrCreateCountry,
  searchCitiesWorldwide,
} from '../lib/locations';
import type { CityPreset } from '../types/models';

export interface UseCitySearchOptions {
  country: CountryLocation;
  city: CityPreset;
  enabled?: boolean;
  debounceMs?: number;
  formatDetectedNote?: (detected: DetectedLocation, country: CountryLocation) => string;
  onSelectLocation: (country: CountryLocation, city: CityPreset) => void;
}

export function useCitySearch({
  country,
  city,
  enabled = true,
  debounceMs = 320,
  formatDetectedNote,
  onSelectLocation,
}: UseCitySearchOptions) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    let active = true;
    setSearching(true);
    const timer = setTimeout(() => {
      searchCitiesWorldwide(trimmed, country.code)
        .then((res) => {
          if (active) setResults(res);
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, debounceMs);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [enabled, query, country.code, debounceMs]);

  const displayedCities = useMemo(() => {
    const exists = country.cities.some(
      (c) => c.name.toLowerCase() === city.name.toLowerCase()
    );
    return exists ? country.cities : [city, ...country.cities];
  }, [country, city]);

  const resetSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setNote(null);
  }, []);

  const detectLocation = useCallback(async () => {
    setDetecting(true);
    setNote(null);
    try {
      const detected = await detectUserLocation();
      if (!detected) {
        setNote('No pudimos ubicarte — busca tu ciudad abajo.');
        return;
      }
      const nextCountry = findOrCreateCountry(
        detected.countryCode,
        detected.countryName,
        detected.city
      );
      onSelectLocation(nextCountry, detected.city);
      setQuery('');
      setResults([]);
      setNote(
        formatDetectedNote
          ? formatDetectedNote(detected, nextCountry)
          : `Detectada: ${detected.city.name}, ${nextCountry.name}`
      );
    } finally {
      setDetecting(false);
    }
  }, [formatDetectedNote, onSelectLocation]);

  const selectSearchResult = useCallback(
    (item: CitySearchResult) => {
      const pickedCity: CityPreset = { name: item.name, lat: item.lat, lon: item.lon };
      const nextCountry = findOrCreateCountry(
        item.countryCode,
        item.countryName,
        pickedCity
      );
      onSelectLocation(nextCountry, pickedCity);
      setQuery('');
      setResults([]);
      setNote(null);
    },
    [onSelectLocation]
  );

  return {
    query,
    setQuery,
    results,
    searching,
    detecting,
    note,
    setNote,
    displayedCities,
    detectLocation,
    selectSearchResult,
    resetSearch,
  };
}
