import type { TWeatherIcon } from './weather';

export interface IHourlyForecast {
  time: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  description: string;
  icon: TWeatherIcon;
  humidity: number;
  windSpeed: number;
  precipitationChance: number;
}

export interface IHourlyPage {
  items: IHourlyForecast[];
  nextCursor: string | null;
  hasMore: boolean;
  timezoneOffset: number;
}
