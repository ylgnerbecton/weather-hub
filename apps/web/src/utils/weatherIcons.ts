import AcUnitRounded from '@mui/icons-material/AcUnitRounded';
import BedtimeRounded from '@mui/icons-material/BedtimeRounded';
import BlurOnRounded from '@mui/icons-material/BlurOnRounded';
import CloudRounded from '@mui/icons-material/CloudRounded';
import GrainRounded from '@mui/icons-material/GrainRounded';
import HelpOutlineRounded from '@mui/icons-material/HelpOutlineRounded';
import ThunderstormRounded from '@mui/icons-material/ThunderstormRounded';
import WbSunnyRounded from '@mui/icons-material/WbSunnyRounded';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { ComponentType } from 'react';
import type { TWeatherIcon } from '../types/weather';

export const WEATHER_ICON_COMPONENTS: Record<TWeatherIcon, ComponentType<SvgIconProps>> = {
  'clear-day': WbSunnyRounded,
  'clear-night': BedtimeRounded,
  cloudy: CloudRounded,
  rain: GrainRounded,
  thunderstorm: ThunderstormRounded,
  snow: AcUnitRounded,
  mist: BlurOnRounded,
  unknown: HelpOutlineRounded,
};

export const WEATHER_ICON_LABELS: Record<TWeatherIcon, string> = {
  'clear-day': 'Clear sky',
  'clear-night': 'Clear night',
  cloudy: 'Cloudy',
  rain: 'Rain',
  thunderstorm: 'Thunderstorm',
  snow: 'Snow',
  mist: 'Mist',
  unknown: 'Unknown conditions',
};
