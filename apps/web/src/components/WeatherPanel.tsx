import SearchRounded from '@mui/icons-material/SearchRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useWeather } from '../api/queries';
import type { TUnits } from '../types/api';
import type { ILocationCandidate } from '../types/location';
import { formatUpdatedAt } from '../utils/formatters';
import { CurrentWeather } from './CurrentWeather';
import { Disclaimer } from './Disclaimer';
import { ForecastList } from './ForecastList';
import { HourlyForecast } from './HourlyForecast';
import { StateMessage } from './StateMessage';
import { UnitToggle } from './UnitToggle';

interface IWeatherPanelProps {
  location: ILocationCandidate | null;
  units: TUnits;
  onUnitsChange: (units: TUnits) => void;
}

export function WeatherPanel({ location, units, onUnitsChange }: IWeatherPanelProps): JSX.Element {
  const weather = useWeather(location, units);
  const isCentered = location === null || weather.isLoading || weather.isError;

  let body: JSX.Element;
  if (location === null) {
    body = (
      <StateMessage
        tone="light"
        title="Search for a city to view the forecast."
        description="Start typing a city name in the search panel to see current conditions and the next five days."
        icon={<SearchRounded sx={{ fontSize: 56, color: 'rgba(255, 255, 255, 0.8)' }} />}
      />
    );
  } else if (weather.isLoading) {
    body = (
      <StateMessage
        tone="light"
        title="Loading the latest weather..."
        icon={<CircularProgress sx={{ color: 'common.white' }} />}
      />
    );
  } else if (weather.isError || weather.data === undefined) {
    const message =
      weather.error instanceof Error ? weather.error.message : 'Weather data is unavailable.';
    body = (
      <StateMessage
        tone="light"
        title="Could not load the weather"
        description={message}
        action={
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => {
              void weather.refetch();
            }}
            sx={{ borderColor: 'rgba(255, 255, 255, 0.6)' }}
          >
            Try again
          </Button>
        }
      />
    );
  } else {
    const report = weather.data;
    body = (
      <Stack spacing={3}>
        <CurrentWeather cityLabel={location.label} current={report.current} units={units} />
        <ForecastList forecast={report.forecast} />
        <HourlyForecast location={location} units={units} />
        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.2)' }} />
        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.75)' }}>
          Updated {formatUpdatedAt(report.updatedAt)}
        </Typography>
      </Stack>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
        p: { xs: 3, md: 4 },
        gap: 3,
        color: 'common.white',
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Weather
        </Typography>
        <UnitToggle units={units} onChange={onUnitsChange} />
      </Stack>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: isCentered ? 'center' : 'flex-start',
        }}
      >
        {body}
      </Box>

      <Disclaimer variant="full" tone="light" />
    </Box>
  );
}
