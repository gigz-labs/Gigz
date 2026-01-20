// ═══════════════════════════════════════════════════════════════
// GIGZ COLOR PALETTE
// ═══════════════════════════════════════════════════════════════

export const COLORS = {
  // Brand Colors
  primary: '#007AFF',
  primaryLight: '#E3F2FD',
  primaryDark: '#0056CC',
  secondary: '#1e9be8',
  secondaryLight: '#E8F4FC',

  // Status Colors
  success: '#34C759',
  successLight: '#E8F8ED',
  warning: '#FF9500',
  warningLight: '#FFF3E0',
  error: '#FF3B30',
  errorLight: '#FFEBEE',
  info: '#5AC8FA',
  infoLight: '#E3F2FD',

  // Neutral Colors
  black: '#000000',
  dark: '#212121',
  darkGray: '#424242',
  gray: '#8E8E93',
  mediumGray: '#AEAEB2',
  lightGray: '#E5E5EA',
  veryLightGray: '#F2F2F7',
  background: '#F8F9FA',
  white: '#FFFFFF',

  // Tier Colors
  tierBronze: '#CD7F32',
  tierSilver: '#C0C0C0',
  tierGold: '#FFD700',
  tierPlatinum: '#E5E4E2',

  // Category Colors
  standardLabour: '#4CAF50',
  standardLabourLight: '#E8F5E9',
  skilledLabour: '#2196F3',
  skilledLabourLight: '#E3F2FD',
  hospitality: '#9C27B0',
  hospitalityLight: '#F3E5F5',
  quickGigz: '#FF9800',
  quickGigzLight: '#FFF3E0',

  // Badge Colors
  gigzReady: '#007AFF',
  basicTools: '#FF9500',
  handyTools: '#FF3B30',
  smartServe: '#5856D6',
  forklift: '#34C759',
  barReady: '#AF52DE',
  handyGigz: '#FF9500',

  // Verification Status Colors
  verified: '#34C759',
  pending: '#FF9500',
  rejected: '#FF3B30',
  notStarted: '#8E8E93',

  // Overlay Colors
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  overlayDark: 'rgba(0, 0, 0, 0.7)',

  // Shadow
  shadow: '#000000',
};

// Category color getter
export function getCategoryColor(category: string): string {
  switch (category) {
    case 'standard':
      return COLORS.standardLabour;
    case 'skilled':
      return COLORS.skilledLabour;
    case 'hospitality':
      return COLORS.hospitality;
    case 'quickGigz':
      return COLORS.quickGigz;
    default:
      return COLORS.primary;
  }
}

export function getCategoryLightColor(category: string): string {
  switch (category) {
    case 'standard':
      return COLORS.standardLabourLight;
    case 'skilled':
      return COLORS.skilledLabourLight;
    case 'hospitality':
      return COLORS.hospitalityLight;
    case 'quickGigz':
      return COLORS.quickGigzLight;
    default:
      return COLORS.primaryLight;
  }
}

// Status color getter
export function getStatusColor(status: string): string {
  switch (status) {
    case 'approved':
    case 'completed':
    case 'verified':
      return COLORS.success;
    case 'pending':
    case 'submitted':
    case 'in_progress':
      return COLORS.warning;
    case 'rejected':
    case 'failed':
    case 'cancelled':
      return COLORS.error;
    default:
      return COLORS.gray;
  }
}
