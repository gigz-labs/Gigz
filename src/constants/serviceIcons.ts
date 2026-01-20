import { ServiceType, ServiceCategory } from '../types';

// ═══════════════════════════════════════════════════════════════
// SERVICE ICONS (Ionicons)
// ═══════════════════════════════════════════════════════════════

export const SERVICE_ICONS: Record<ServiceType, string> = {
  // Standard
  'Moving Help': 'cube-outline',
  'Landscaping': 'leaf-outline',
  'Packing': 'archive-outline',
  'General Labour': 'body-outline',

  // Skilled
  'Furniture Assembly': 'bed-outline',
  'Handyman': 'hammer-outline',
  'Forklift Driver': 'car-outline',

  // Hospitality
  'Waitstaff': 'restaurant-outline',
  'Bartender': 'wine-outline',

  // Quick Gigz
  'Dog Walker': 'paw-outline',
  'Snow Shoveller': 'snow-outline',
  'Lawn Mower': 'flower-outline',
};

export const CATEGORY_ICONS: Record<ServiceCategory, string> = {
  standard: 'body-outline',
  skilled: 'build-outline',
  hospitality: 'beer-outline',
  quickGigz: 'flash-outline',
};

export const CATEGORY_TITLES: Record<ServiceCategory, string> = {
  standard: 'Standard General Labour',
  skilled: 'Skilled General Labour',
  hospitality: 'Hospitality',
  quickGigz: 'Quick Gigz',
};

export const CATEGORY_DESCRIPTIONS: Record<ServiceCategory, string> = {
  standard: 'Physical labor tasks like moving, landscaping, and packing',
  skilled: 'Tasks requiring specialized skills and certifications',
  hospitality: 'Food and beverage service for events (requires SmartServe)',
  quickGigz: 'Quick, short-duration tasks',
};

// Badge icons
export const BADGE_ICONS: Record<string, string> = {
  gigzReady: 'ribbon-outline',
  basicTools: 'construct-outline',
  handyTools: 'hammer-outline',
  smartServe: 'wine-outline',
  forklift: 'car-outline',
  barReady: 'beer-outline',
  handyGigz: 'build-outline',
};

// Verification status icons
export const STATUS_ICONS: Record<string, string> = {
  none: 'ellipse-outline',
  pending: 'time-outline',
  approved: 'checkmark-circle',
  rejected: 'close-circle',
  completed: 'checkmark-circle',
};

// Tool icons
export const TOOL_ICONS: Record<string, string> = {
  'Drill/Driver + Battery + Charger': 'hardware-chip-outline',
  'Essential Bits': 'cog-outline',
  'Allen Keys (Assorted)': 'key-outline',
  'Pliers/Channel Locks': 'cut-outline',
  'Hammer': 'hammer-outline',
  'Measuring Tape': 'resize-outline',
  'Leveler': 'analytics-outline',
  'Voltage Tester': 'flash-outline',
  'Stud Finder': 'scan-outline',
};

// Helper function to get icon for service
export function getServiceIcon(serviceType: ServiceType): string {
  return SERVICE_ICONS[serviceType] || 'help-outline';
}

// Helper function to get icon for category
export function getCategoryIcon(category: ServiceCategory): string {
  return CATEGORY_ICONS[category] || 'apps-outline';
}
