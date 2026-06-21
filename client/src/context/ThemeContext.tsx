import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material';

type ThemeMode = 'dark' | 'light';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: (mode?: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({ mode: 'dark', toggleTheme: () => {} });

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#6C5DD3', light: '#8677E0', dark: '#4A3F9E' },
    secondary: { main: '#2CCE8D', light: '#5DDBA8', dark: '#1FA373' },
    success: { main: '#2CCE8D' },
    warning: { main: '#FFB74D' },
    error: { main: '#FF6B6B' },
    background: { default: '#0A0B1E', paper: '#131538' },
    text: { primary: '#FFFFFF', secondary: '#8E8E9A' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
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
        root: { borderRadius: 12, textTransform: 'none', fontWeight: 600 },
        contained: {
          background: 'linear-gradient(135deg, #6C5DD3 0%, #8B7CF0 100%)',
          '&:hover': { background: 'linear-gradient(135deg, #5B4DC2 0%, #7A6BE0 100%)' },
        },
      },
    },
  },
});

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#6C5DD3', light: '#8677E0', dark: '#4A3F9E' },
    secondary: { main: '#2CCE8D', light: '#5DDBA8', dark: '#1FA373' },
    success: { main: '#2CCE8D' },
    warning: { main: '#FFB74D' },
    error: { main: '#FF6B6B' },
    background: { default: '#F5F5F7', paper: '#FFFFFF' },
    text: { primary: '#1A1A2E', secondary: '#666680' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: '#FFFFFF',
          border: '1px solid rgba(0,0,0,0.08)',
          borderRadius: 20,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, textTransform: 'none', fontWeight: 600 },
        contained: {
          background: 'linear-gradient(135deg, #6C5DD3 0%, #8B7CF0 100%)',
          color: '#fff',
          '&:hover': { background: 'linear-gradient(135deg, #5B4DC2 0%, #7A6BE0 100%)' },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F5F5F7 100%)',
          borderRight: '1px solid rgba(0,0,0,0.08)',
        },
      },
    },
  },
});

export const useThemeMode = () => useContext(ThemeContext);

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('dark');

  useEffect(() => {
    const saved = localStorage.getItem('themeMode') as ThemeMode;
    if (saved) setMode(saved);
  }, []);

  const toggleTheme = (newMode?: ThemeMode) => {
    const next = newMode || (mode === 'dark' ? 'light' : 'dark');
    setMode(next);
    localStorage.setItem('themeMode', next);
  };

  const theme = mode === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
