import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { TUnits } from '../types/api';
import type { ICurrentWeather } from '../types/weather';
import { formatTemperature, formatWind, temperatureUnit } from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface ICurrentWeatherProps {
  cityLabel: string;
  current: ICurrentWeather;
  units: TUnits;
}

const CHIP_SX = { bgcolor: 'rgba(255, 255, 255, 0.16)', color: 'common.white' } as const;

export function CurrentWeather({ cityLabel, current, units }: ICurrentWeatherProps): JSX.Element {
  return (
    <Stack alignItems="center" spacing={1} sx={{ textAlign: 'center' }}>
      <WeatherIcon
        icon={current.icon}
        sx={{ fontSize: { xs: 96, md: 132 }, color: 'common.white' }}
      />
      <Typography variant="h5" fontWeight={600}>
        {cityLabel}
      </Typography>
      <Typography
        component="p"
        sx={{ fontSize: { xs: 64, md: 96 }, fontWeight: 700, lineHeight: 1 }}
      >
        {formatTemperature(current.temperature)}
      </Typography>
      <Typography
        variant="h6"
        sx={{ textTransform: 'capitalize', color: 'rgba(255, 255, 255, 0.9)' }}
      >
        {current.description}
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center" useFlexGap>
        <Chip
          size="small"
          sx={CHIP_SX}
          label={`Feels like ${formatTemperature(current.feelsLike)}`}
        />
        <Chip size="small" sx={CHIP_SX} label={`Humidity ${current.humidity}%`} />
        <Chip size="small" sx={CHIP_SX} label={`Wind ${formatWind(current.windSpeed, units)}`} />
      </Stack>
      <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
        Temperatures shown in {temperatureUnit(units)}
      </Typography>
    </Stack>
  );
}
