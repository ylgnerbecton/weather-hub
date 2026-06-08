import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useHourlyForecast } from '../api/queries';
import { CARD_BORDER, CARD_GRADIENT } from '../theme';
import type { TUnits } from '../types/api';
import type { IHourlyForecast, IHourlyPage } from '../types/hourly';
import type { ILocationCandidate } from '../types/location';
import {
  formatHour,
  formatPercent,
  formatTemperature,
  formatWeekdayShort,
} from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface IHourlyForecastProps {
  location: ILocationCandidate;
  units: TUnits;
}

function flattenUnique(pages: IHourlyPage[]): IHourlyForecast[] {
  const seen = new Set<string>();
  const items: IHourlyForecast[] = [];
  for (const page of pages) {
    for (const item of page.items) {
      if (!seen.has(item.time)) {
        seen.add(item.time);
        items.push(item);
      }
    }
  }
  return items;
}

export function HourlyForecast({ location, units }: IHourlyForecastProps): JSX.Element {
  const hourly = useHourlyForecast(location, units);

  if (hourly.isLoading) {
    return (
      <Stack spacing={1.5}>
        <Typography variant="h6" fontWeight={700}>
          Hourly Forecast
        </Typography>
        <Skeleton variant="rounded" height={132} sx={{ bgcolor: 'rgba(255, 255, 255, 0.18)' }} />
      </Stack>
    );
  }

  if (hourly.isError || hourly.data === undefined) {
    return (
      <Stack spacing={1.5}>
        <Typography variant="h6" fontWeight={700}>
          Hourly Forecast
        </Typography>
        <Alert
          severity="warning"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                void hourly.refetch();
              }}
            >
              Retry
            </Button>
          }
        >
          Could not load the hourly forecast.
        </Alert>
      </Stack>
    );
  }

  const offset = hourly.data.pages[0]?.timezoneOffset ?? 0;
  const items = flattenUnique(hourly.data.pages);

  return (
    <Stack spacing={1.5}>
      <Typography variant="h6" fontWeight={700}>
        Hourly Forecast
      </Typography>
      <Box
        component="ul"
        aria-label="Hourly forecast"
        sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', m: 0, p: 0, pb: 1 }}
      >
        {items.map((item) => (
          <Stack
            component="li"
            key={item.time}
            alignItems="center"
            spacing={0.5}
            sx={{
              listStyle: 'none',
              minWidth: 76,
              background: CARD_GRADIENT,
              border: CARD_BORDER,
              borderRadius: 3,
              p: 1,
            }}
          >
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.75)' }}>
              {formatWeekdayShort(item.time, offset)}
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {formatHour(item.time, offset)}
            </Typography>
            <WeatherIcon icon={item.icon} sx={{ fontSize: 28, color: 'common.white' }} />
            <Typography variant="body2" fontWeight={700}>
              {formatTemperature(item.temperature)}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.75)' }}>
              {formatPercent(item.precipitationChance)}
            </Typography>
          </Stack>
        ))}
      </Box>
      <Box>
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          onClick={() => {
            void hourly.fetchNextPage();
          }}
          disabled={!hourly.hasNextPage || hourly.isFetchingNextPage}
          sx={{ borderColor: 'rgba(255, 255, 255, 0.5)' }}
        >
          {hourly.isFetchingNextPage
            ? 'Loading...'
            : hourly.hasNextPage
              ? 'Load more hours'
              : 'No more hours'}
        </Button>
      </Box>
    </Stack>
  );
}
