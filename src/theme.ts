export const Theme = {
  colors: {
    background: '#0D0B14',
    backgroundLight: '#13101D',
    surface: '#1A1626',
    surfaceLight: '#211D30',
    surfaceBorder: '#2A2540',
    surfaceHighlight: '#2E2944',

    primary: '#C9AA71',
    primaryDark: '#A88B4A',
    primaryLight: '#E4CC93',
    primaryGlow: 'rgba(201, 170, 113, 0.3)',

    accent: '#B8860B',
    accentLight: '#DAA520',

    text: '#E8E0D4',
    textSecondary: '#9B917E',
    textMuted: '#6B6355',
    textDim: '#4A4540',

    success: '#5B8C5A',
    successLight: '#7AB648',
    error: '#9B3B3B',
    errorLight: '#C94040',
    warning: '#B8860B',
    warningLight: '#DAA520',

    divine: '#E8CC44',
    chaos: '#C49A2A',
    exalted: '#8B6FD4',
    mirror: '#E06090',
    regal: '#C0C0C0',
    generic: '#87CEEB',

    divider: '#2A2540',
  },

  shadows: {
    card: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 4,
    },
    glow: {
      shadowColor: '#C9AA71',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 12,
      elevation: 6,
    },
    subtle: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 2,
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },

  borderRadius: {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 18,
  },

  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 26,
    hero: 32,
  },

  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
};

export const getCurrencyColor = (currency: string): string => {
  switch (currency.toLowerCase()) {
    case 'divine': return Theme.colors.divine;
    case 'chaos': return Theme.colors.chaos;
    case 'exalted': return Theme.colors.exalted;
    case 'mirror': return Theme.colors.mirror;
    case 'regal': return Theme.colors.regal;
    case 'alchemy':
    case 'alch': return '#FFD700';
    case 'augmentation':
    case 'aug': return '#87CEEB';
    case 'transmutation':
    case 'transmute': return '#90EE90';
    case 'vaal': return '#8B0000';
    default: return Theme.colors.generic;
  }
};

export const getCurrencyIcon = (currency: string): string => {
  switch (currency.toLowerCase()) {
    case 'divine': return 'diamond';
    case 'chaos': return 'flash';
    case 'exalted': return 'star';
    case 'mirror': return 'copy';
    case 'regal': return 'ribbon';
    case 'alchemy':
    case 'alch': return 'color-filter';
    case 'augmentation':
    case 'aug': return 'add-circle';
    case 'transmutation':
    case 'transmute': return 'add';
    case 'vaal': return 'skull';
    default: return 'cash';
  }
};

export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  return `${diffMonths}mo ago`;
};
