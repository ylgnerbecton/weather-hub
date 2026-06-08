import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { DISCLAIMER_FULL, DISCLAIMER_SHORT } from '../disclaimer';

interface IDisclaimerProps {
  variant: 'full' | 'short';
  tone?: 'light' | 'dark';
}

export function Disclaimer({ variant, tone = 'dark' }: IDisclaimerProps): JSX.Element {
  const color = tone === 'light' ? 'rgba(255, 255, 255, 0.72)' : 'text.secondary';

  if (variant === 'short') {
    return (
      <Box component="section" aria-label="Disclaimer">
        <Typography variant="caption" sx={{ color, lineHeight: 1.5 }}>
          {DISCLAIMER_SHORT}
        </Typography>
      </Box>
    );
  }

  return (
    <Stack component="section" aria-label="Disclaimer" spacing={1}>
      {DISCLAIMER_FULL.map((paragraph) => (
        <Typography key={paragraph.slice(0, 24)} variant="caption" sx={{ color, lineHeight: 1.5 }}>
          {paragraph}
        </Typography>
      ))}
    </Stack>
  );
}
