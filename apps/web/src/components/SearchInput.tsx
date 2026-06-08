import SearchRounded from '@mui/icons-material/SearchRounded';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import type { KeyboardEventHandler } from 'react';
import { MAX_QUERY_LENGTH } from '../config';

interface ISearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: KeyboardEventHandler<HTMLInputElement>;
  isLoading: boolean;
  isExpanded: boolean;
  listboxId: string;
  activeOptionId: string | null;
}

export function SearchInput({
  value,
  onChange,
  onKeyDown,
  isLoading,
  isExpanded,
  listboxId,
  activeOptionId,
}: ISearchInputProps): JSX.Element {
  return (
    <TextField
      fullWidth
      size="small"
      label="City"
      placeholder="Search by city"
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      onKeyDown={onKeyDown}
      autoComplete="off"
      slotProps={{
        htmlInput: {
          role: 'combobox',
          'aria-autocomplete': 'list',
          'aria-expanded': isExpanded,
          'aria-controls': listboxId,
          'aria-activedescendant': activeOptionId ?? undefined,
          'aria-label': 'Search by city',
          maxLength: MAX_QUERY_LENGTH,
          spellCheck: false,
        },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRounded fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: isLoading ? (
            <InputAdornment position="end">
              <CircularProgress size={16} aria-label="Searching" />
            </InputAdornment>
          ) : undefined,
        },
      }}
    />
  );
}
