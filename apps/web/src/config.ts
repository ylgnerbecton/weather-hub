import type { TUnits } from './types/api';

const DEFAULT_API_BASE_URL = 'http://localhost:3001';

export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;

export const SEARCH_DEBOUNCE_MS = 300;

export const MIN_QUERY_LENGTH = 2;

export const MAX_QUERY_LENGTH = 100;

export const HOURLY_PAGE_SIZE = 8;

export const RECENT_SEARCHES_MAX = 5;

export const RECENT_SEARCHES_STORAGE_KEY = 'weatherhub.recent-searches';

export const LOCATIONS_STALE_MS = 60_000;

export const WEATHER_STALE_MS = 5 * 60_000;

export const DEFAULT_UNITS: TUnits = 'imperial';
