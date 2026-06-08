import { useCallback, useEffect, useState } from 'react';
import { RECENT_SEARCHES_MAX, RECENT_SEARCHES_STORAGE_KEY } from '../config';
import type { ILocationCandidate } from '../types/location';
import { readJson, writeJson } from '../utils/storage';

function isLocationCandidate(value: unknown): value is ILocationCandidate {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.lat === 'number' &&
    typeof candidate.lon === 'number' &&
    typeof candidate.label === 'string'
  );
}

function loadRecentSearches(): ILocationCandidate[] {
  const stored = readJson<unknown>(RECENT_SEARCHES_STORAGE_KEY, []);
  if (!Array.isArray(stored)) {
    return [];
  }
  return stored.filter(isLocationCandidate).slice(0, RECENT_SEARCHES_MAX);
}

export interface IUseRecentSearches {
  recentSearches: ILocationCandidate[];
  addRecentSearch: (location: ILocationCandidate) => void;
  clearRecentSearches: () => void;
}

export function useRecentSearches(): IUseRecentSearches {
  const [recentSearches, setRecentSearches] = useState<ILocationCandidate[]>(loadRecentSearches);

  useEffect(() => {
    writeJson(RECENT_SEARCHES_STORAGE_KEY, recentSearches);
  }, [recentSearches]);

  const addRecentSearch = useCallback((location: ILocationCandidate) => {
    setRecentSearches((current) => {
      const withoutDuplicate = current.filter((item) => item.id !== location.id);
      return [location, ...withoutDuplicate].slice(0, RECENT_SEARCHES_MAX);
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  return { recentSearches, addRecentSearch, clearRecentSearches };
}
