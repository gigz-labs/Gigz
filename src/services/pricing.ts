import {
  WorkType,
  PriceCalculation,
  ServiceType,
  ServiceCategory,
  ToolKitLevel,
  AVAILABLE_SERVICES,
} from '../types';

// ═══════════════════════════════════════════════════════════════
// PRICING CONSTANTS
// ═══════════════════════════════════════════════════════════════

// Legacy hourly rates (kept for backward compatibility)
const LEGACY_HOURLY_RATES: Record<WorkType, number> = {
  'Moving help': 20,
  'General Labour': 18,
};

// New service-based hourly rates
export const SERVICE_HOURLY_RATES: Record<ServiceType, number> = {
  // Standard General Labour - $20/hr
  'Moving Help': 20,
  'Landscaping': 20,
  'Packing': 20,
  'General Labour': 20,

  // Skilled General Labour - $22/hr base
  'Furniture Assembly': 22,
  'Handyman': 22,

  // Forklift - $25/hr (specialty skilled)
  'Forklift Driver': 25,

  // Hospitality
  'Waitstaff': 21,
  'Bartender': 24,

  // Quick Gigz - $20/hr
  'Dog Walker': 20,
  'Snow Shoveller': 20,
  'Lawn Mower': 20,
};

export const TOOL_BONUS_PER_HOUR = 2; // +$2/hr for workers with tools
export const SERVICE_FEE_PERCENTAGE = 0.15; // 15%
export const BOOKING_FEE = 5; // $5 flat
export const TAX_RATE = 0.13; // 13% Ontario HST

export const OVERTIME_THRESHOLD_HOURS = 8;
export const OVERTIME_MULTIPLIER = 1.5;

export const MINIMUM_HOURS: Record<ServiceCategory, number> = {
  standard: 2,
  skilled: 2,
  hospitality: 2,
  quickGigz: 1.5,
};

// ═══════════════════════════════════════════════════════════════
// LEGACY PRICING (kept for backward compatibility)
// ═══════════════════════════════════════════════════════════════

export function calculatePrice(
  typeOfWork: WorkType,
  durationOfWork: number
): PriceCalculation {
  const baseHourlyRate = LEGACY_HOURLY_RATES[typeOfWork];
  const base = baseHourlyRate * durationOfWork;
  const serviceFee = base * SERVICE_FEE_PERCENTAGE;
  const bookingFee = BOOKING_FEE;
  const subTotal = base + serviceFee + bookingFee;
  const tax = subTotal * TAX_RATE;
  const total = subTotal + tax;

  return {
    baseHourlyRate,
    base: Number(base.toFixed(2)),
    serviceFee: Number(serviceFee.toFixed(2)),
    bookingFee,
    subTotal: Number(subTotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    total: Number(total.toFixed(2)),
  };
}

// ═══════════════════════════════════════════════════════════════
// NEW PRICING SYSTEM
// ═══════════════════════════════════════════════════════════════

export interface NewPriceCalculationInput {
  serviceType: ServiceType;
  serviceCategory: ServiceCategory;
  durationHours: number;
  requiresTools: boolean;
  workerCount: number;
}

export interface NewPriceBreakdown {
  // Rates
  baseHourlyRate: number;
  toolsBonus: number;
  effectiveHourlyRate: number;

  // Hours breakdown
  totalHours: number;
  regularHours: number;
  overtimeHours: number;

  // Per worker amounts
  regularAmount: number;
  overtimeAmount: number;
  perWorkerSubtotal: number;

  // Totals
  workerCount: number;
  baseTotal: number; // All workers combined
  serviceFee: number;
  bookingFee: number;
  subTotal: number;
  tax: number;
  total: number;

  // For display
  formattedTotal: string;
  formattedPerWorker: string;

  // Legacy compatibility fields
  base: number;
}

export function calculateNewPrice(input: NewPriceCalculationInput): NewPriceBreakdown {
  const {
    serviceType,
    serviceCategory,
    durationHours,
    requiresTools,
    workerCount,
  } = input;

  // Get base rate for service
  const baseHourlyRate = SERVICE_HOURLY_RATES[serviceType] || 20;

  // Calculate tools bonus
  const toolsBonus = requiresTools ? TOOL_BONUS_PER_HOUR : 0;
  const effectiveHourlyRate = baseHourlyRate + toolsBonus;

  // Calculate hours (regular vs overtime)
  const regularHours = Math.min(durationHours, OVERTIME_THRESHOLD_HOURS);
  const overtimeHours = Math.max(0, durationHours - OVERTIME_THRESHOLD_HOURS);

  // Calculate per-worker amounts
  const regularAmount = regularHours * effectiveHourlyRate;
  const overtimeAmount = overtimeHours * effectiveHourlyRate * OVERTIME_MULTIPLIER;
  const perWorkerSubtotal = regularAmount + overtimeAmount;

  // Calculate totals for all workers
  const baseTotal = perWorkerSubtotal * workerCount;
  const serviceFee = baseTotal * SERVICE_FEE_PERCENTAGE;
  const bookingFee = BOOKING_FEE;
  const subTotal = baseTotal + serviceFee + bookingFee;
  const tax = subTotal * TAX_RATE;
  const total = subTotal + tax;

  return {
    baseHourlyRate,
    toolsBonus,
    effectiveHourlyRate,
    totalHours: durationHours,
    regularHours,
    overtimeHours,
    regularAmount: Number(regularAmount.toFixed(2)),
    overtimeAmount: Number(overtimeAmount.toFixed(2)),
    perWorkerSubtotal: Number(perWorkerSubtotal.toFixed(2)),
    workerCount,
    baseTotal: Number(baseTotal.toFixed(2)),
    serviceFee: Number(serviceFee.toFixed(2)),
    bookingFee,
    subTotal: Number(subTotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    total: Number(total.toFixed(2)),
    formattedTotal: `$${total.toFixed(2)}`,
    formattedPerWorker: `$${perWorkerSubtotal.toFixed(2)}`,
    // Legacy compatibility
    base: Number(baseTotal.toFixed(2)),
  };
}

// ═══════════════════════════════════════════════════════════════
// WORKER EARNINGS CALCULATION
// ═══════════════════════════════════════════════════════════════

export interface WorkerEarnings {
  baseEarnings: number; // What worker earns (base + tools)
  overtimeEarnings: number; // Overtime portion
  totalEarnings: number; // Total before any deductions
  tipAmount: number; // Customer tip (if any)
  grandTotal: number; // Earnings + tip
}

export function calculateWorkerEarnings(
  priceBreakdown: NewPriceBreakdown,
  tipAmount: number = 0
): WorkerEarnings {
  // Worker earns the base rate portion (not service fee, booking fee, or tax)
  const baseEarnings = priceBreakdown.regularAmount;
  const overtimeEarnings = priceBreakdown.overtimeAmount;
  const totalEarnings = baseEarnings + overtimeEarnings;
  const grandTotal = totalEarnings + tipAmount;

  return {
    baseEarnings: Number(baseEarnings.toFixed(2)),
    overtimeEarnings: Number(overtimeEarnings.toFixed(2)),
    totalEarnings: Number(totalEarnings.toFixed(2)),
    tipAmount: Number(tipAmount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  };
}

// ═══════════════════════════════════════════════════════════════
// PRICE DISPLAY UTILITIES
// ═══════════════════════════════════════════════════════════════

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function getHourlyRateDisplay(
  serviceType: ServiceType,
  requiresTools: boolean
): string {
  const baseRate = SERVICE_HOURLY_RATES[serviceType] || 20;
  const toolsBonus = requiresTools ? TOOL_BONUS_PER_HOUR : 0;
  const effectiveRate = baseRate + toolsBonus;

  if (requiresTools) {
    return `$${effectiveRate}/hr ($${baseRate} + $${toolsBonus} tools)`;
  }
  return `$${effectiveRate}/hr`;
}

export function getServiceRateRange(serviceCategory: ServiceCategory): string {
  switch (serviceCategory) {
    case 'standard':
      return '$20-22/hr';
    case 'skilled':
      return '$22-25/hr';
    case 'hospitality':
      return '$21-24/hr';
    case 'quickGigz':
      return '$20/hr';
    default:
      return '$20+/hr';
  }
}

export function getServiceRate(serviceType: ServiceType): number {
  return SERVICE_HOURLY_RATES[serviceType] || 20;
}

export function getMinimumHours(serviceCategory: ServiceCategory): number {
  return MINIMUM_HOURS[serviceCategory] || 2;
}

// ═══════════════════════════════════════════════════════════════
// DURATION OPTIONS
// ═══════════════════════════════════════════════════════════════

export interface DurationOption {
  label: string;
  value: number;
  isMinimum?: boolean;
  includesOvertime?: boolean;
  overtimeHours?: number;
}

export const STANDARD_DURATION_OPTIONS: DurationOption[] = [
  { label: '2 hours', value: 2, isMinimum: true },
  { label: '4 hours', value: 4 },
  { label: '6 hours', value: 6 },
  { label: '8 hours', value: 8 },
  { label: 'All Day (8hrs + 2hrs OT)', value: 10, includesOvertime: true, overtimeHours: 2 },
];

export const QUICK_GIGZ_DURATION_OPTIONS: DurationOption[] = [
  { label: '1.5 hours', value: 1.5, isMinimum: true },
  { label: '2 hours', value: 2 },
  { label: '3 hours', value: 3 },
];

export function getDurationOptions(serviceCategory: ServiceCategory): DurationOption[] {
  return serviceCategory === 'quickGigz'
    ? QUICK_GIGZ_DURATION_OPTIONS
    : STANDARD_DURATION_OPTIONS;
}
