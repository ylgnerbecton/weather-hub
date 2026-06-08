import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { InfiniteData, UseInfiniteQueryResult, UseQueryResult } from '@tanstack/react-query';
import { LOCATIONS_STALE_MS, MIN_QUERY_LENGTH, WEATHER_STALE_MS } from '../config';
import type { TUnits } from '../types/api';
import type { IHourlyPage } from '../types/hourly';
import type { ILocationCandidate, ILocationsResponse } from '../types/location';
import type { IWeatherReport } from '../types/weather';
import { fetchHourlyForecast, fetchLocations, fetchWeather } from './weather-api';

export function useLocations(query: string): UseQueryResult<ILocationsResponse, Error> {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ['locations', trimmed],
    queryFn: ({ signal }) => fetchLocations(trimmed, signal),
    enabled: trimmed.length >= MIN_QUERY_LENGTH,
    placeholderData: keepPreviousData,
    staleTime: LOCATIONS_STALE_MS,
  });
}

export function useWeather(
  location: ILocationCandidate | null,
  units: TUnits,
): UseQueryResult<IWeatherReport, Error> {
  return useQuery({
    queryKey: ['weather', location?.lat ?? null, location?.lon ?? null, units],
    queryFn: ({ signal }) => {
      if (location === null) {
        throw new Error('A location is required to fetch weather.');
      }
      return fetchWeather(location.lat, location.lon, units, signal);
    },
    enabled: location !== null,
    staleTime: WEATHER_STALE_MS,
  });
}

export function useHourlyForecast(
  location: ILocationCandidate | null,
  units: TUnits,
): UseInfiniteQueryResult<InfiniteData<IHourlyPage, string | null>, Error> {
  return useInfiniteQuery({
    queryKey: ['hourly', location?.lat ?? null, location?.lon ?? null, units],
    queryFn: ({ pageParam, signal }) => {
      if (location === null) {
        throw new Error('A location is required to fetch the hourly forecast.');
      }
      return fetchHourlyForecast(location.lat, location.lon, units, pageParam, signal);
    },
    enabled: location !== null,
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: WEATHER_STALE_MS,
  });
}
