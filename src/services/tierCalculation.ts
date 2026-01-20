import { Worker, WorkerTier } from '../types';
import { db } from '../config/firebase';

// ═══════════════════════════════════════════════════════════════
// TIER CALCULATION
// ═══════════════════════════════════════════════════════════════

/**
 * Calculate worker's tier based on certifications, tools, and skills
 *
 * Tier Definitions:
 * 0: Not certified (can't work)
 * 1: GigzReady certified, Standard jobs only
 * 2: Tier 1 + Basic Tools
 * 3: Tier 1 + Skilled Labour (HandyGigz)
 * 4: Tier 3 + Basic Tools
 * 5: Tier 4 + Handy Tools
 * 6: Has Certificate (SmartServe/Forklift) only
 * 7: Tier 2 + Certificate
 * 8: Tier 3 + Certificate
 * 9: Tier 4 + Certificate
 * 10: Tier 5 + Certificate
 */
export function calculateWorkerTier(worker: Worker): WorkerTier {
  const hasGigzReady = worker.gigzReady?.exam?.lastResult === 'passed';
  const hasBasicTools = worker.tools?.hasBasicKit || false;
  const hasHandyTools = worker.tools?.hasHandyKit || false;
  const hasHandyGigz = worker.handyGigz?.exam?.lastResult === 'passed';
  const hasCertificate =
    worker.certifications?.smartServe?.status === 'approved' ||
    worker.certifications?.forklift?.status === 'approved';

  // Must have GigzReady to work at all
  if (!hasGigzReady) return 0;

  // Calculate base tier (without certificates)
  let baseTier: WorkerTier = 1;

  if (hasHandyGigz && hasHandyTools) {
    baseTier = 5;
  } else if (hasHandyGigz && hasBasicTools) {
    baseTier = 4;
  } else if (hasHandyGigz) {
    baseTier = 3;
  } else if (hasBasicTools) {
    baseTier = 2;
  }

  // Add certificate bonus (tiers 6-10)
  if (hasCertificate) {
    if (baseTier === 5) return 10;
    if (baseTier === 4) return 9;
    if (baseTier === 3) return 8;
    if (baseTier === 2) return 7;
    return 6;
  }

  return baseTier;
}

// ═══════════════════════════════════════════════════════════════
// BADGE CALCULATION
// ═══════════════════════════════════════════════════════════════

export type BadgeType =
  | 'gigzReady'
  | 'basicTools'
  | 'handyTools'
  | 'smartServe'
  | 'forklift'
  | 'barReady'
  | 'handyGigz';

export function calculateWorkerBadges(worker: Worker): BadgeType[] {
  const badges: BadgeType[] = [];

  if (worker.gigzReady?.exam?.lastResult === 'passed') {
    badges.push('gigzReady');
  }
  if (worker.tools?.hasBasicKit) {
    badges.push('basicTools');
  }
  if (worker.tools?.hasHandyKit) {
    badges.push('handyTools');
  }
  if (worker.certifications?.smartServe?.status === 'approved') {
    badges.push('smartServe');
  }
  if (worker.certifications?.forklift?.status === 'approved') {
    badges.push('forklift');
  }
  if (worker.certifications?.barReady?.examPassed) {
    badges.push('barReady');
  }
  if (worker.handyGigz?.exam?.lastResult === 'passed') {
    badges.push('handyGigz');
  }

  return badges;
}

// ═══════════════════════════════════════════════════════════════
// BADGE DISPLAY INFO
// ═══════════════════════════════════════════════════════════════

export interface BadgeInfo {
  id: BadgeType;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const BADGE_INFO: Record<BadgeType, BadgeInfo> = {
  gigzReady: {
    id: 'gigzReady',
    name: 'Gigz Ready',
    icon: 'ribbon-outline',
    color: '#007AFF',
    description: 'Completed safety certification',
  },
  basicTools: {
    id: 'basicTools',
    name: 'Basic Tools',
    icon: 'construct-outline',
    color: '#FF9500',
    description: 'Has verified Basic GigzKit',
  },
  handyTools: {
    id: 'handyTools',
    name: 'Handy Tools',
    icon: 'hammer-outline',
    color: '#FF3B30',
    description: 'Has verified Handy GigzKit',
  },
  smartServe: {
    id: 'smartServe',
    name: 'SmartServe',
    icon: 'wine-outline',
    color: '#5856D6',
    description: 'Licensed for alcohol service',
  },
  forklift: {
    id: 'forklift',
    name: 'Forklift',
    icon: 'car-outline',
    color: '#34C759',
    description: 'Certified forklift operator',
  },
  barReady: {
    id: 'barReady',
    name: 'Bar Ready',
    icon: 'beer-outline',
    color: '#AF52DE',
    description: 'Passed bartending exam',
  },
  handyGigz: {
    id: 'handyGigz',
    name: 'Handy Gigz',
    icon: 'build-outline',
    color: '#FF9500',
    description: 'Skilled labour certified',
  },
};

// ═══════════════════════════════════════════════════════════════
// RECALCULATE & UPDATE WORKER
// ═══════════════════════════════════════════════════════════════

export async function recalculateWorkerTierAndBadges(workerId: string): Promise<{
  tier: WorkerTier;
  badges: BadgeType[];
}> {
  const workerDoc = await db.collection('workers').doc(workerId).get();

  if (!workerDoc.exists) {
    throw new Error(`Worker ${workerId} not found`);
  }

  const worker = { id: workerDoc.id, ...workerDoc.data() } as Worker;
  const tier = calculateWorkerTier(worker);
  const badges = calculateWorkerBadges(worker);

  await db.collection('workers').doc(workerId).update({
    tier,
    badges,
  });

  console.log(`[TierCalc] Worker ${workerId} updated: Tier ${tier}, Badges: ${badges.join(', ')}`);

  return { tier, badges };
}

// ═══════════════════════════════════════════════════════════════
// ELIGIBILITY CHECKS
// ═══════════════════════════════════════════════════════════════

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
  missingRequirements?: string[];
}

export function checkWorkerEligibility(
  worker: Worker,
  requirements: {
    requiresGigzReady?: boolean;
    requiresHandyGigz?: boolean;
    requiresBasicTools?: boolean;
    requiresHandyTools?: boolean;
    requiresSmartServe?: boolean;
    requiresForklift?: boolean;
    requiresBarReady?: boolean;
    minimumTier?: WorkerTier;
  }
): EligibilityResult {
  const missing: string[] = [];

  if (requirements.requiresGigzReady && worker.gigzReady?.exam?.lastResult !== 'passed') {
    missing.push('GigzReady certification');
  }

  if (requirements.requiresHandyGigz && worker.handyGigz?.exam?.lastResult !== 'passed') {
    missing.push('HandyGigz certification');
  }

  if (requirements.requiresBasicTools && !worker.tools?.hasBasicKit) {
    missing.push('Basic GigzKit');
  }

  if (requirements.requiresHandyTools && !worker.tools?.hasHandyKit) {
    missing.push('Handy GigzKit');
  }

  if (requirements.requiresSmartServe && worker.certifications?.smartServe?.status !== 'approved') {
    missing.push('SmartServe license');
  }

  if (requirements.requiresForklift && worker.certifications?.forklift?.status !== 'approved') {
    missing.push('Forklift certification');
  }

  if (requirements.requiresBarReady && !worker.certifications?.barReady?.examPassed) {
    missing.push('BarReady exam');
  }

  const workerTier = calculateWorkerTier(worker);
  if (requirements.minimumTier && workerTier < requirements.minimumTier) {
    missing.push(`Tier ${requirements.minimumTier} or higher`);
  }

  if (missing.length > 0) {
    return {
      eligible: false,
      reason: `Missing: ${missing.join(', ')}`,
      missingRequirements: missing,
    };
  }

  return { eligible: true };
}

// ═══════════════════════════════════════════════════════════════
// TIER DISPLAY INFO
// ═══════════════════════════════════════════════════════════════

export function getTierName(tier: WorkerTier): string {
  const names: Record<WorkerTier, string> = {
    0: 'Not Certified',
    1: 'Standard',
    2: 'Standard + Tools',
    3: 'Skilled',
    4: 'Skilled + Basic Tools',
    5: 'Skilled + Full Tools',
    6: 'Certified',
    7: 'Standard + Tools + Cert',
    8: 'Skilled + Cert',
    9: 'Skilled + Tools + Cert',
    10: 'Elite',
  };
  return names[tier] || 'Unknown';
}

export function getTierColor(tier: WorkerTier): string {
  if (tier === 0) return '#8E8E93'; // Gray
  if (tier <= 2) return '#34C759'; // Green
  if (tier <= 5) return '#007AFF'; // Blue
  if (tier <= 8) return '#AF52DE'; // Purple
  return '#FFD700'; // Gold
}
