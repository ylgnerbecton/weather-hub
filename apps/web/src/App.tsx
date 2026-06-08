import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { AppLayout } from './components/AppLayout';
import { SearchPanel } from './components/SearchPanel';
import { WeatherPanel } from './components/WeatherPanel';
import { DEFAULT_UNITS } from './config';
import { useRecentSearches } from './hooks/useRecentSearches';
import { theme } from './theme';
import type { TUnits } from './types/api';
import type { ILocationCandidate } from './types/location';

const QUERY_RETRY_COUNT = 1;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: QUERY_RETRY_COUNT,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App(): JSX.Element {
  const [selectedLocation, setSelectedLocation] = useState<ILocationCandidate | null>(null);
  const [units, setUnits] = useState<TUnits>(DEFAULT_UNITS);
  const { recentSearches, addRecentSearch, clearRecentSearches } = useRecentSearches();

  const handleSelect = useCallback(
    (location: ILocationCandidate) => {
      setSelectedLocation(location);
      addRecentSearch(location);
    },
    [addRecentSearch],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppLayout
          sidebar={
            <SearchPanel
              recentSearches={recentSearches}
              selectedLocationId={selectedLocation?.id ?? null}
              onSelect={handleSelect}
              onClearRecent={clearRecentSearches}
            />
          }
          main={<WeatherPanel location={selectedLocation} units={units} onUnitsChange={setUnits} />}
        />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
