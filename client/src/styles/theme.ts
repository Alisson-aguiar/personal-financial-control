import { createTheme } from '@mui/material';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6C5DD3',
      light: '#8677E0',
      dark: '#4A3F9E',
    },
    secondary: {
      main: '#2CCE8D',
      light: '#5DDBA8',
      dark: '#1FA373',
    },
    success: {
      main: '#2CCE8D',
      light: '#5DDBA8',
      dark: '#1FA373',
    },
    warning: {
      main: '#FFB74D',
      light: '#FFCC80',
      dark: '#F57C00',
    },
    error: {
      main: '#FF6B6B',
      light: '#FF8A8A',
      dark: '#E55555',
    },
    background: {
      default: '#0A0B1E',
      paper: '#131538',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#8E8E9A',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, fontSize: '2.5rem' },
    h2: { fontWeight: 700, fontSize: '2rem' },
    h3: { fontWeight: 600, fontSize: '1.75rem' },
    h4: { fontWeight: 600, fontSize: '1.5rem' },
    h5: { fontWeight: 600, fontSize: '1.25rem' },
    h6: { fontWeight: 600, fontSize: '1rem' },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(145deg, #131538 0%, #1A1D4A 100%)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 20,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 24px',
        },
        contained: {
          background: 'linear-gradient(135deg, #6C5DD3 0%, #8B7CF0 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5B4DC2 0%, #7A6BE0 100%)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            background: 'rgba(255,255,255,0.05)',
          },
        },
      },
    },
  },
});
