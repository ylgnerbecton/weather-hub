import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import type { MouseEvent } from 'react';
import type { TUnits } from '../types/api';

interface IUnitToggleProps {
  units: TUnits;
  onChange: (units: TUnits) => void;
}

export function UnitToggle({ units, onChange }: IUnitToggleProps): JSX.Element {
  const handleChange = (_event: MouseEvent<HTMLElement>, next: TUnits | null): void => {
    if (next !== null) {
      onChange(next);
    }
  };

  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={units}
      onChange={handleChange}
      aria-label="Temperature units"
      sx={{
        '& .MuiToggleButton-root': {
          color: 'rgba(255, 255, 255, 0.82)',
          borderColor: 'rgba(255, 255, 255, 0.4)',
          px: 1.5,
        },
        '& .MuiToggleButton-root.Mui-selected': {
          color: 'common.white',
          bgcolor: 'rgba(255, 255, 255, 0.22)',
        },
        '& .MuiToggleButton-root.Mui-selected:hover': {
          bgcolor: 'rgba(255, 255, 255, 0.3)',
        },
      }}
    >
      <ToggleButton value="imperial" aria-label="Fahrenheit">
        °F
      </ToggleButton>
      <ToggleButton value="metric" aria-label="Celsius">
        °C
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
