import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ILocationCandidate } from '../types/location';

interface IRecentSearchesProps {
  items: ILocationCandidate[];
  selectedId: string | null;
  onSelect: (location: ILocationCandidate) => void;
  onClear: () => void;
}

export function RecentSearches({
  items,
  selectedId,
  onSelect,
  onClear,
}: IRecentSearchesProps): JSX.Element | null {
  if (items.length === 0) {
    return null;
  }

  return (
    <Box component="section" aria-label="Recent searches">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="overline" color="text.secondary">
          Recent
        </Typography>
        <Button size="small" onClick={onClear} sx={{ minWidth: 0 }}>
          Clear
        </Button>
      </Stack>
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
        {items.map((location) => (
          <Chip
            key={location.id}
            label={location.label}
            variant={location.id === selectedId ? 'filled' : 'outlined'}
            color={location.id === selectedId ? 'primary' : 'default'}
            onClick={() => {
              onSelect(location);
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}
