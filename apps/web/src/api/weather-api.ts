import { HOURLY_PAGE_SIZE } from '../config';
import type { TUnits } from '../types/api';
import type { IHourlyPage } from '../types/hourly';
import type { ILocationsResponse } from '../types/location';
import type { IWeatherReport } from '../types/weather';
import { getJson } from './client';

export function fetchLocations(query: string, signal?: AbortSignal): Promise<ILocationsResponse> {
  return getJson<ILocationsResponse>(`/api/locations?query=${encodeURIComponent(query)}`, signal);
}

export function fetchWeather(
  lat: number,
  lon: number,
  units: TUnits,
  signal?: AbortSignal,
): Promise<IWeatherReport> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon), units });
  return getJson<IWeatherReport>(`/api/weather?${params.toString()}`, signal);
}

export function fetchHourlyForecast(
  lat: number,
  lon: number,
  units: TUnits,
  cursor: string | null,
  signal?: AbortSignal,
): Promise<IHourlyPage> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    units,
    limit: String(HOURLY_PAGE_SIZE),
  });
  if (cursor !== null) {
    params.set('cursor', cursor);
  }
  return getJson<IHourlyPage>(`/api/forecast/hourly?${params.toString()}`, signal);
}
