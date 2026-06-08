import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CARD_BORDER, CARD_GRADIENT } from '../theme';
import type { IDailyForecast } from '../types/weather';
import { formatTemperature } from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface IForecastCardProps {
  day: IDailyForecast;
}

export function ForecastCard({ day }: IForecastCardProps): JSX.Element {
  return (
    <Box
      component="li"
      aria-label={`${day.weekday}: ${day.condition}, low ${day.minTemp} degrees, high ${day.maxTemp} degrees`}
      sx={{
        listStyle: 'none',
        background: CARD_GRADIENT,
        border: CARD_BORDER,
        borderRadius: 3,
        p: 1.5,
        textAlign: 'center',
      }}
    >
      <Typography variant="subtitle2" fontWeight={700} noWrap>
        {day.weekday}
      </Typography>
      <WeatherIcon icon={day.icon} sx={{ fontSize: 40, my: 0.5, color: 'common.white' }} />
      <Stack direction="row" justifyContent="center" spacing={1.5}>
        <Box>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            L
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            {formatTemperature(day.minTemp)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            H
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            {formatTemperature(day.maxTemp)}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
