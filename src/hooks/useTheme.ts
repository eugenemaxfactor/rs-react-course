import { useContext } from 'react';
import { ThemeContext } from '../сontext/ThemeContext';

export function useTheme() {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error('ThemeProvider is missing');
  }

  return context;
}
