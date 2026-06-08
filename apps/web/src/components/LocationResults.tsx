import Alert from '@mui/material/Alert';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { MIN_QUERY_LENGTH } from '../config';
import type { ILocationCandidate } from '../types/location';

interface ILocationResultsProps {
  query: string;
  results: ILocationCandidate[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  activeIndex: number;
  listboxId: string;
  optionId: (index: number) => string;
  onSelect: (location: ILocationCandidate) => void;
  onActiveIndexChange: (index: number) => void;
}

export function LocationResults({
  query,
  results,
  isLoading,
  isError,
  errorMessage,
  activeIndex,
  listboxId,
  optionId,
  onSelect,
  onActiveIndexChange,
}: ILocationResultsProps): JSX.Element | null {
  if (query.trim().length < MIN_QUERY_LENGTH) {
    return null;
  }

  if (isError) {
    return (
      <Alert severity="warning" role="alert">
        {errorMessage}
      </Alert>
    );
  }

  if (isLoading && results.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" role="status" aria-live="polite">
        Searching for cities...
      </Typography>
    );
  }

  if (results.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" role="status" aria-live="polite">
        No cities found.
      </Typography>
    );
  }

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <List id={listboxId} role="listbox" aria-label="City results" dense disablePadding>
        {results.map((location, index) => (
          <ListItemButton
            key={location.id}
            id={optionId(index)}
            role="option"
            selected={index === activeIndex}
            aria-selected={index === activeIndex}
            onMouseEnter={() => {
              onActiveIndexChange(index);
            }}
            onClick={() => {
              onSelect(location);
            }}
          >
            <ListItemText primary={location.name} secondary={location.label} />
          </ListItemButton>
        ))}
      </List>
    </Paper>
  );
}
