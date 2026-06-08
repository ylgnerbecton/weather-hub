import type { TtlCache } from '../cache/ttl-cache';
import type { OpenWeatherClient, ProviderGeoItem } from '../clients/openweather.client';
import type { LocationCandidate } from '../contracts/location.contract';

function buildId(item: ProviderGeoItem): string {
  return [item.lat, item.lon, item.country, item.state ?? '', item.name].join(':');
}

function buildLabel(item: ProviderGeoItem): string {
  return [item.name, item.state, item.country]
    .filter((part): part is string => part !== undefined && part.length > 0)
    .join(', ');
}

function toCandidate(item: ProviderGeoItem): LocationCandidate {
  return {
    id: buildId(item),
    name: item.name,
    state: item.state ?? null,
    country: item.country,
    lat: item.lat,
    lon: item.lon,
    label: buildLabel(item),
  };
}

export class LocationService {
  private readonly client: OpenWeatherClient;
  private readonly cache: TtlCache;

  constructor(client: OpenWeatherClient, cache: TtlCache) {
    this.client = client;
    this.cache = cache;
  }

  async search(query: string): Promise<LocationCandidate[]> {
    const normalized = query.trim();
    const cacheKey = `geocode:${normalized.toLowerCase()}`;
    const items = await this.cache.getOrSet(cacheKey, () => this.client.geocode(normalized));
    return items.map(toCandidate);
  }
}
