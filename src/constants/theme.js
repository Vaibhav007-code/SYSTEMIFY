export const THEME = {
  colors: {
    // Netflix-inspired palette
    background: '#141414',       // Deep black
    backgroundLight: '#1F1F1F',  // Slightly lighter black
    surface: '#2A2A2A',          // Card background
    surfaceLight: '#343434',     // Elevated surfaces
    
    // Red accents
    primary: '#E50914',          // Netflix red
    primaryDark: '#B20710',      // Darker red
    primaryLight: '#F40612',     // Bright red
    
    // Gold accents
    accent: '#D4AF37',           // Rich gold
    accentLight: '#E5C158',      // Light gold
    accentDark: '#B8941F',       // Dark gold
    
    // Text
    text: '#FFFFFF',             // Pure white
    textSecondary: '#B3B3B3',    // Gray
    textMuted: '#808080',        // Dark gray
    textDim: '#4D4D4D',          // Very dark gray
    
    // Status
    success: '#46D369',          // Green
    warning: '#FFA500',          // Orange
    error: '#E50914',            // Red
    
    // Gradients
    gradientRed: ['#E50914', '#B20710'],
    gradientGold: ['#D4AF37', '#B8941F'],
    gradientDark: ['#2A2A2A', '#1F1F1F'],
    gradientAccent: ['#E50914', '#D4AF37'],
    
    // Shadows
    shadow: 'rgba(229, 9, 20, 0.4)',
    shadowDark: 'rgba(0, 0, 0, 0.8)',
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
  },
  
  typography: {
    h1: {
      fontSize: 34,
      fontWeight: '800',
      lineHeight: 42,
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 26,
      fontWeight: '700',
      lineHeight: 34,
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 28,
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
    },
    bodyBold: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 24,
    },
    caption: {
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    small: {
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
    },
  },
  
  shadows: {
    small: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 8,
      elevation: 4,
    },
    medium: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.6,
      shadowRadius: 16,
      elevation: 8,
    },
    large: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.7,
      shadowRadius: 24,
      elevation: 12,
    },
    glow: {
      shadowColor: '#E50914',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 12,
      elevation: 6,
    },
  },
};