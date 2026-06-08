import type { TtlCache } from '../cache/ttl-cache';
import type {
  OpenWeatherClient,
  ProviderCurrentWeather,
  ProviderForecast,
  ProviderForecastEntry,
} from '../clients/openweather.client';
import type { HourlyForecast, HourlyPage } from '../contracts/hourly.contract';
import type { CurrentWeather, WeatherLocation, WeatherReport } from '../contracts/weather.contract';
import type { Units } from '../domain/units';
import { aggregateForecast } from '../utils/forecast-aggregation';
import type { ForecastEntry } from '../utils/forecast-aggregation';
import { decodeCursor, encodeCursor } from '../utils/pagination';
import { roundTemperature } from '../utils/temperature';
import { normalizeIcon } from '../utils/weather-icon';

const MS_PER_SECOND = 1000;

const FALLBACK_CONDITION = { main: 'Unknown', description: '', icon: '' };

function conditionOf(weather: { main: string; description: string; icon: string }[]) {
  return weather[0] ?? FALLBACK_CONDITION;
}

function toForecastEntries(forecast: ProviderForecast): ForecastEntry[] {
  return forecast.list.map((entry) => {
    const condition = conditionOf(entry.weather);
    return {
      dt: entry.dt,
      temp: entry.main.temp,
      tempMin: entry.main.temp_min,
      tempMax: entry.main.temp_max,
      condition: condition.main,
      description: condition.description,
      icon: normalizeIcon(condition.icon),
    };
  });
}

function toCurrent(current: ProviderCurrentWeather): CurrentWeather {
  const condition = conditionOf(current.weather);
  return {
    temperature: roundTemperature(current.main.temp),
    feelsLike: roundTemperature(current.main.feels_like),
    condition: condition.main,
    description: condition.description,
    icon: normalizeIcon(condition.icon),
    humidity: Math.round(current.main.humidity),
    windSpeed: Math.round(current.wind.speed),
    observedAt: new Date(current.dt * MS_PER_SECOND).toISOString(),
  };
}

function toLocation(forecast: ProviderForecast, current: ProviderCurrentWeather): WeatherLocation {
  return {
    name: forecast.city.name.length > 0 ? forecast.city.name : current.name,
    state: null,
    country: forecast.city.country ?? current.sys.country ?? '',
    lat: forecast.city.coord.lat,
    lon: forecast.city.coord.lon,
  };
}

function toHourly(entry: ProviderForecastEntry): HourlyForecast {
  const condition = conditionOf(entry.weather);
  return {
    time: new Date(entry.dt * MS_PER_SECOND).toISOString(),
    temperature: roundTemperature(entry.main.temp),
    feelsLike: roundTemperature(entry.main.feels_like),
    condition: condition.main,
    description: condition.description,
    icon: normalizeIcon(condition.icon),
    humidity: Math.round(entry.main.humidity),
    windSpeed: Math.round(entry.wind.speed),
    precipitationChance: entry.pop ?? 0,
  };
}

export class WeatherService {
  private readonly client: OpenWeatherClient;
  private readonly cache: TtlCache;

  constructor(client: OpenWeatherClient, cache: TtlCache) {
    this.client = client;
    this.cache = cache;
  }

  async getReport(lat: number, lon: number, units: Units): Promise<WeatherReport> {
    const [current, forecast] = await Promise.all([
      this.cache.getOrSet(this.currentKey(lat, lon, units), () =>
        this.client.currentWeather(lat, lon, units),
      ),
      this.fetchForecast(lat, lon, units),
    ]);
    const daily = aggregateForecast(toForecastEntries(forecast), forecast.city.timezone);
    return {
      location: toLocation(forecast, current),
      units,
      current: toCurrent(current),
      forecast: daily,
      updatedAt: new Date().toISOString(),
    };
  }

  async getHourly(
    lat: number,
    lon: number,
    units: Units,
    cursor: string | undefined,
    limit: number,
  ): Promise<HourlyPage> {
    const forecast = await this.fetchForecast(lat, lon, units);
    const afterDt = cursor === undefined ? null : decodeCursor(cursor);
    const remaining =
      afterDt === null ? forecast.list : forecast.list.filter((entry) => entry.dt > afterDt);
    const pageEntries = remaining.slice(0, limit);
    const hasMore = remaining.length > limit;
    const last = pageEntries.at(-1);
    return {
      items: pageEntries.map(toHourly),
      nextCursor: hasMore && last !== undefined ? encodeCursor(last.dt) : null,
      hasMore,
      timezoneOffset: forecast.city.timezone,
    };
  }

  private fetchForecast(lat: number, lon: number, units: Units): Promise<ProviderForecast> {
    return this.cache.getOrSet(this.forecastKey(lat, lon, units), () =>
      this.client.forecast(lat, lon, units),
    );
  }

  private currentKey(lat: number, lon: number, units: Units): string {
    return `current:${lat}:${lon}:${units}`;
  }

  private forecastKey(lat: number, lon: number, units: Units): string {
    return `forecast:${lat}:${lon}:${units}`;
  }
}
