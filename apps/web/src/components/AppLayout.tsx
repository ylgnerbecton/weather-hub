import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { PANEL_GRADIENT, SIDEBAR_BG } from '../theme';

interface IAppLayoutProps {
  sidebar: ReactNode;
  main: ReactNode;
}

export function AppLayout({ sidebar, main }: IAppLayoutProps): JSX.Element {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        bgcolor: 'background.default',
        display: 'flex',
        justifyContent: 'center',
        alignItems: { xs: 'stretch', md: 'center' },
        p: { xs: 0, md: 3 },
      }}
    >
      <Box
        data-testid="weatherhub-card"
        sx={{
          width: '100%',
          maxWidth: 1200,
          minHeight: { md: 720 },
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          bgcolor: 'background.paper',
          borderRadius: { xs: 0, md: 4 },
          overflow: 'hidden',
          boxShadow: { xs: 0, md: '0 24px 60px rgba(15, 23, 42, 0.18)' },
        }}
      >
        <Box
          component="aside"
          sx={{
            width: { xs: '100%', md: 320 },
            flexShrink: 0,
            bgcolor: SIDEBAR_BG,
            borderRight: { md: '1px solid rgba(15, 23, 42, 0.06)' },
          }}
        >
          {sidebar}
        </Box>
        <Box component="main" sx={{ flex: 1, minWidth: 0, background: PANEL_GRADIENT }}>
          {main}
        </Box>
      </Box>
    </Box>
  );
}
