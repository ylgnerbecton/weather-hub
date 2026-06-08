import { createTheme } from '@mui/material/styles';

export const SIDEBAR_BG = '#f6f8fb';

export const PANEL_GRADIENT = 'linear-gradient(160deg, #5b9bf3 0%, #2f6fce 45%, #1e3a8a 100%)';

export const CARD_GRADIENT =
  'linear-gradient(160deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.08) 100%)';

export const CARD_BORDER = '1px solid rgba(255, 255, 255, 0.28)';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2563eb' },
    background: { default: '#e9eef6', paper: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#475569' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
});
