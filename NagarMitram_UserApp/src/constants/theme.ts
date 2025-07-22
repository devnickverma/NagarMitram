export const colors = {
  primary: '#58a28e',
  primaryDark: '#4a8b79',
  primaryLight: '#6bb19f',
  accent: '#7cc0a9',
  background: '#f8faf9',
  surface: '#ffffff',
  surfaceVariant: '#f1f8f5',
  text: {
    primary: '#1a1a1a',
    secondary: '#757575',
    light: '#9e9e9e',
    onPrimary: '#ffffff',
  },
  border: '#e8f2ef',
  secondary: '#85c5b5', // Secondary color for water category
  success: '#4caf50',
  warning: '#ff9800',
  error: '#f44336',
  
  // Category colors with darker green theme
  categories: {
    road: '#58a28e',
    lighting: '#6bb19f',
    sanitation: '#4a8b79',
    parks: '#7cc0a9',
    water: '#85c5b5',
    other: '#58a28e',
  }
};

export const typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  fontWeights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
};

export const shadows = {
  sm: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};