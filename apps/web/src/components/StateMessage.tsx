import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface IStateMessageProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  tone?: 'light' | 'dark';
}

export function StateMessage({
  title,
  description,
  icon,
  action,
  tone = 'dark',
}: IStateMessageProps): JSX.Element {
  const titleColor = tone === 'light' ? 'common.white' : 'text.primary';
  const descriptionColor = tone === 'light' ? 'rgba(255, 255, 255, 0.82)' : 'text.secondary';
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 220,
        textAlign: 'center',
        p: 3,
      }}
    >
      <Stack spacing={1.5} alignItems="center" sx={{ maxWidth: 440 }}>
        {icon}
        <Typography variant="h6" sx={{ color: titleColor }}>
          {title}
        </Typography>
        {description !== undefined && (
          <Typography variant="body2" sx={{ color: descriptionColor }}>
            {description}
          </Typography>
        )}
        {action}
      </Stack>
    </Box>
  );
}
