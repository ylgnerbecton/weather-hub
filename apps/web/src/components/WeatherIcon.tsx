import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { TWeatherIcon } from '../types/weather';
import { WEATHER_ICON_COMPONENTS, WEATHER_ICON_LABELS } from '../utils/weatherIcons';

interface IWeatherIconProps extends SvgIconProps {
  icon: TWeatherIcon;
}

export function WeatherIcon({ icon, ...iconProps }: IWeatherIconProps): JSX.Element {
  const IconComponent = WEATHER_ICON_COMPONENTS[icon];
  return <IconComponent titleAccess={WEATHER_ICON_LABELS[icon]} {...iconProps} />;
}
