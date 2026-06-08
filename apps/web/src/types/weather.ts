import type { TUnits } from './api';

export type TWeatherIcon =
  | 'clear-day'
  | 'clear-night'
  | 'cloudy'
  | 'rain'
  | 'thunderstorm'
  | 'snow'
  | 'mist'
  | 'unknown';

export interface IWeatherLocation {
  name: string;
  state: string | null;
  country: string;
  lat: number;
  lon: number;
}

export interface ICurrentWeather {
  temperature: number;
  feelsLike: number;
  condition: string;
  description: string;
  icon: TWeatherIcon;
  humidity: number;
  windSpeed: number;
  observedAt: string;
}

export interface IDailyForecast {
  date: string;
  weekday: string;
  minTemp: number;
  maxTemp: number;
  condition: string;
  description: string;
  icon: TWeatherIcon;
}

export interface IWeatherReport {
  location: IWeatherLocation;
  units: TUnits;
  current: ICurrentWeather;
  forecast: IDailyForecast[];
  updatedAt: string;
}
