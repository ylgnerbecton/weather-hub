import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import type { KeyboardEventHandler } from 'react';
import { useLocations } from '../api/queries';
import { SEARCH_DEBOUNCE_MS } from '../config';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { ILocationCandidate } from '../types/location';
import { Disclaimer } from './Disclaimer';
import { LocationResults } from './LocationResults';
import { RecentSearches } from './RecentSearches';
import { SearchInput } from './SearchInput';

const LISTBOX_ID = 'location-listbox';

function optionId(index: number): string {
  return `location-option-${index}`;
}

interface ISearchPanelProps {
  recentSearches: ILocationCandidate[];
  selectedLocationId: string | null;
  onSelect: (location: ILocationCandidate) => void;
  onClearRecent: () => void;
}

export function SearchPanel({
  recentSearches,
  selectedLocationId,
  onSelect,
  onClearRecent,
}: ISearchPanelProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [isListOpen, setIsListOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);
  const locations = useLocations(debouncedQuery);
  const results = locations.data?.items ?? [];

  useEffect(() => {
    setActiveIndex(0);
  }, [debouncedQuery]);

  const handleSelect = (location: ILocationCandidate): void => {
    onSelect(location);
    setQuery(location.name);
    setIsListOpen(false);
  };

  const handleChange = (value: string): void => {
    setQuery(value);
    setIsListOpen(true);
  };

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (!isListOpen || results.length === 0) {
      if (event.key === 'Enter') {
        event.preventDefault();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((current) => Math.min(current + 1, results.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((current) => Math.max(current - 1, 0));
        break;
      case 'Enter': {
        event.preventDefault();
        const selected = results[activeIndex] ?? results[0];
        if (selected !== undefined) {
          handleSelect(selected);
        }
        break;
      }
      case 'Escape':
        setIsListOpen(false);
        break;
      default:
        break;
    }
  };

  const errorMessage =
    locations.error instanceof Error ? locations.error.message : 'Search failed.';
  const isExpanded = isListOpen && results.length > 0;
  const activeOptionId = isExpanded ? optionId(activeIndex) : null;

  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
      <Box>
        <Typography variant="overline" color="text.secondary">
          WeatherHub
        </Typography>
        <Typography variant="h5" fontWeight={700}>
          Search Weather
        </Typography>
      </Box>

      <Stack spacing={1.5}>
        <SearchInput
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          isLoading={locations.isFetching}
          isExpanded={isExpanded}
          listboxId={LISTBOX_ID}
          activeOptionId={activeOptionId}
        />
        {isListOpen && (
          <LocationResults
            query={debouncedQuery}
            results={results}
            isLoading={locations.isFetching}
            isError={locations.isError}
            errorMessage={errorMessage}
            activeIndex={activeIndex}
            listboxId={LISTBOX_ID}
            optionId={optionId}
            onSelect={handleSelect}
            onActiveIndexChange={setActiveIndex}
          />
        )}
      </Stack>

      <RecentSearches
        items={recentSearches}
        selectedId={selectedLocationId}
        onSelect={handleSelect}
        onClear={onClearRecent}
      />

      <Box sx={{ mt: 'auto', pt: 2 }}>
        <Disclaimer variant="short" tone="dark" />
      </Box>
    </Box>
  );
}
