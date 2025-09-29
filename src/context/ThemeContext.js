import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'eventPlannerTheme';

const palettes = {
  light: {
    mode: 'light',
    background: 'linear-gradient(to bottom, #fafafa 0%, #f3f4f6 100%)',
    text: '#1f2937',
    purple: '#8b5cf6',
    purpleLight: '#a78bfa',
    blue: '#3b82f6',
    blueLight: '#60a5fa',
    green: '#10b981',
    greenLight: '#34d399',
    amber: '#f59e0b',
    amberLight: '#fbbf24',
    red: '#ef4444',
    headerBg: 'linear-gradient(to right, rgba(255,255,255,0.95), rgba(249,250,251,0.95))',
    headerBorder: 'rgba(229, 231, 235, 0.6)',
    surface: 'rgba(255,255,255,0.7)',
    surfaceBorder: 'rgba(255,255,255,0.2)',
    inputBg: 'linear-gradient(to right, #ffffff, #fafafa)',
    inputBorder: '#e5e7eb',
    inputText: '#374151',
  },
  dark: {
    mode: 'dark',
    background: 'linear-gradient(to bottom, #0f0f0f 0%, #1a1a1a 100%)',
    text: '#f3f4f6',
    purple: '#a78bfa',
    purpleLight: '#c4b5fd',
    blue: '#60a5fa',
    blueLight: '#93c5fd',
    green: '#10b981',
    greenLight: '#34d399',
    amber: '#f59e0b',
    amberLight: '#fbbf24',
    red: '#ef4444',
    headerBg: 'linear-gradient(to right, rgba(31,31,31,0.95), rgba(23,23,23,0.95))',
    headerBorder: 'rgba(55, 65, 81, 0.3)',
    surface: 'rgba(31,31,31,0.7)',
    surfaceBorder: 'rgba(255,255,255,0.1)',
    inputBg: 'linear-gradient(to right, #1f1f1f, #262626)',
    inputBorder: '#374151',
    inputText: '#f3f4f6',
  },
};

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const getInitialTheme = () => {
    if (typeof window === 'undefined') return 'light';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
      const legacy = window.localStorage.getItem('darkMode');
      if (legacy != null) {
        try {
          const legacyDark = JSON.parse(legacy);
          return legacyDark ? 'dark' : 'light';
        } catch {}
      }
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  };

  const [theme, setTheme] = useState(getInitialTheme);
  const [isTransitioning, setIsTransitioning] = useState(false);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme);
    localStorage.setItem('darkMode', JSON.stringify(theme === 'dark'));

    const root = document.documentElement;
    const body = document.body;
    const palette = palettes[theme];
    const vars = {
      '--color-bg': palette.background,
      '--color-text': palette.text,
      '--color-purple': palette.purple,
      '--color-purple-light': palette.purpleLight,
      '--color-blue': palette.blue,
      '--color-blue-light': palette.blueLight,
      '--color-green': palette.green,
      '--color-green-light': palette.greenLight,
      '--color-amber': palette.amber,
      '--color-amber-light': palette.amberLight,
      '--color-red': palette.red,
      '--surface': palette.surface,
      '--surface-border': palette.surfaceBorder,
      '--input-bg': palette.inputBg,
      '--input-border': palette.inputBorder,
      '--input-text': palette.inputText,
      '--header-bg': palette.headerBg,
      '--header-border': palette.headerBorder,
    };
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    root.classList.remove('theme-light', 'theme-dark');
    root.classList.add(theme === 'dark' ? 'theme-dark' : 'theme-light');
    body.classList.remove('dark', 'light');
    body.classList.add(theme === 'dark' ? 'dark' : 'light');
  }, [theme]);

  const toggleTheme = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setTheme((t) => (t === 'light' ? 'dark' : 'light'));
      setIsTransitioning(false);
    }, 150);
  };

  const value = useMemo(
    () => ({ theme, palette: palettes[theme], toggleTheme, isTransitioning }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

