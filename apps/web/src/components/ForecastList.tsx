import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { IDailyForecast } from '../types/weather';
import { ForecastCard } from './ForecastCard';

interface IForecastListProps {
  forecast: IDailyForecast[];
}

export function ForecastList({ forecast }: IForecastListProps): JSX.Element {
  return (
    <Stack spacing={1.5}>
      <Typography variant="h6" fontWeight={700}>
        5-Day Forecast
      </Typography>
      <Box
        component="ul"
        aria-label="5-day forecast"
        sx={{
          m: 0,
          p: 0,
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(5, minmax(78px, 1fr))', sm: 'repeat(5, 1fr)' },
          gap: 1.5,
          overflowX: { xs: 'auto', sm: 'visible' },
        }}
      >
        {forecast.map((day) => (
          <ForecastCard key={day.date} day={day} />
        ))}
      </Box>
    </Stack>
  );
}
