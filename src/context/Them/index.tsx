import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import { SecureStorage } from '../../services/secureStorage'; // Import SecureStorage
import { COLORS } from '../../utils/formatters/constants'; // Assuming COLORS is available

// Define the shape of your theme object
interface ThemeColors {
  primary: string;
  primaryDark: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  buttonText: string;
  error: string;
  success: string;
  // Add other colors as needed
}

// Define the shape of your theme context
interface ThemeContextType {
  theme: ThemeColors & { dark: boolean; }; // Combine colors with a 'dark' flag
  toggleTheme: () => void;
  setAppTheme: (newTheme: 'light' | 'dark') => void;
}

// Default light theme colors
const lightThemeColors: ThemeColors = {
  primary: COLORS.primary,
  primaryDark: COLORS.primaryDark,
  accent: COLORS.accent,
  background: COLORS.surface,
  surface: COLORS.surface,
  text: COLORS.primaryDark,
  textSecondary: COLORS.textSecondary,
  buttonText: COLORS.surface,
  error: COLORS.error,
  success: COLORS.success,
};

// Default dark theme colors
const darkThemeColors: ThemeColors = {
  primary: COLORS.secondary, // Darker primary for dark mode
  primaryDark: COLORS.primary,
  accent: COLORS.accent,
  background: COLORS.surface,
  surface: COLORS.surface,
  text: COLORS.primaryDark,
  textSecondary: COLORS.textSecondary,
  buttonText: COLORS.primaryDark,
  error: COLORS.error,
  success: COLORS.success,
};

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [colorScheme, setColorScheme] = useState<ColorSchemeName>(null); // 'light', 'dark', or null

  useEffect(() => {
    // Load saved theme preference
    const loadThemePreference = async () => {
      const savedTheme = (await SecureStorage.loadAppSettings()).theme;
      setColorScheme(savedTheme);
    };
    loadThemePreference();

    // Listen for system theme changes
    const subscription = Appearance.addChangeListener(({ colorScheme: newColorScheme }) => {
      // Only update if no user preference is set, or if user preference is 'system' (if you implement that)
      // For now, we'll let user preference override system, but listen if no preference.
      loadThemePreference(); // Re-load to ensure preference is respected
    });

    return () => subscription.remove();
  }, []);

  const currentTheme = colorScheme === 'dark' ? darkThemeColors : lightThemeColors;
  const isDark = colorScheme === 'dark';

  const toggleTheme = async () => {
    const newTheme = isDark ? 'light' : 'dark';
    await SecureStorage.saveAppSettings({ ...await SecureStorage.loadAppSettings(), theme: newTheme });
    setColorScheme(newTheme);
  };

  const setAppTheme = async (newTheme: 'light' | 'dark') => {
    await SecureStorage.saveAppSettings({ ...await SecureStorage.loadAppSettings(), theme: newTheme });
    setColorScheme(newTheme);
  };

  // Ensure theme object also includes the 'dark' flag
  const themeWithDarkFlag = { ...currentTheme, dark: isDark };

  return (
    <ThemeContext.Provider value={{ theme: themeWithDarkFlag, toggleTheme, setAppTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};