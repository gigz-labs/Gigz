import {
  Worker,
  Location,
  WorkType,
  ServiceType,
  ServiceCategory,
  ToolKitLevel,
  AVAILABLE_SERVICES,
  Work,
} from '../types';
import { getAvailableWorkersByType, getAvailableWorkersByServiceType } from './database';

// ═══════════════════════════════════════════════════════════════
// DISTANCE CALCULATION
// ═══════════════════════════════════════════════════════════════

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(loc2.latitude - loc1.latitude);
  const dLon = toRad(loc2.longitude - loc1.longitude);
  const lat1 = toRad(loc1.latitude);
  const lat2 = toRad(loc2.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// ═══════════════════════════════════════════════════════════════
// WORKER ELIGIBILITY CHECKING
// ═══════════════════════════════════════════════════════════════

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
}

/**
 * Check if a worker is eligible for a specific job based on:
 * - Tier level
 * - Service categories
 * - Certifications
 * - Tools
 */
export function checkWorkerEligibility(
  worker: Worker,
  serviceType: ServiceType,
  serviceCategory: ServiceCategory,
  requiresTools: boolean,
  toolsRequired: ToolKitLevel
): EligibilityResult {
  const reasons: string[] = [];

  // 1. Must be GigzReady certified (tier >= 1)
  if (!worker.tier || worker.tier < 1) {
    reasons.push('Worker is not GigzReady certified');
  }

  // 2. Must have GigzReady exam passed
  if (!worker.gigzReady?.exam?.lastResult || worker.gigzReady.exam.lastResult !== 'passed') {
    reasons.push('Worker has not passed GigzReady exam');
  }

  // 3. Must be available
  if (!worker.available) {
    reasons.push('Worker is not available');
  }

  // 4. Check if worker offers this service type
  const workerOffersService = checkWorkerOffersService(worker, serviceType, serviceCategory);
  if (!workerOffersService) {
    reasons.push(`Worker does not offer ${serviceType}`);
  }

  // 5. Check certification requirements based on service
  const serviceDefinition = AVAILABLE_SERVICES.find(s => s.name === serviceType);
  if (serviceDefinition?.requiresCertification) {
    for (const cert of serviceDefinition.requiresCertification) {
      if (cert === 'smartServe') {
        if (worker.certifications?.smartServe?.status !== 'approved') {
          reasons.push('Worker does not have approved SmartServe certification');
        }
      }
      if (cert === 'forklift') {
        if (worker.certifications?.forklift?.status !== 'approved') {
          reasons.push('Worker does not have approved Forklift certification');
        }
      }
      if (cert === 'barReady') {
        if (!worker.certifications?.barReady?.examPassed) {
          reasons.push('Worker has not passed BarReady exam');
        }
      }
      if (cert === 'handyGigz') {
        if (!worker.handyGigz?.exam?.lastResult || worker.handyGigz.exam.lastResult !== 'passed') {
          reasons.push('Worker has not passed HandyGigz certification');
        }
      }
    }
  }

  // 6. Check tool requirements
  if (requiresTools || toolsRequired !== 'none') {
    const requiredToolLevel = toolsRequired || 'basic';

    if (requiredToolLevel === 'handy') {
      // Needs Handy GigzKit
      if (!worker.tools?.hasHandyKit || worker.tools.verificationStatus !== 'approved') {
        reasons.push('Worker does not have verified Handy GigzKit');
      }
    } else if (requiredToolLevel === 'basic') {
      // Needs at least Basic GigzKit
      const hasVerifiedTools =
        (worker.tools?.hasBasicKit || worker.tools?.hasHandyKit) &&
        worker.tools.verificationStatus === 'approved';
      if (!hasVerifiedTools) {
        reasons.push('Worker does not have verified Basic GigzKit');
      }
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

/**
 * Check if worker offers a specific service type
 */
function checkWorkerOffersService(
  worker: Worker,
  serviceType: ServiceType,
  serviceCategory: ServiceCategory
): boolean {
  // First check new serviceCategories structure
  if (worker.serviceCategories) {
    switch (serviceCategory) {
      case 'standard':
        return worker.serviceCategories.standardLabour?.includes(serviceType as any) ?? false;
      case 'skilled':
        return worker.serviceCategories.skilledLabour?.includes(serviceType as any) ?? false;
      case 'hospitality':
        return worker.serviceCategories.hospitality?.includes(serviceType as any) ?? false;
      case 'quickGigz':
        return worker.serviceCategories.quickGigz?.includes(serviceType as any) ?? false;
    }
  }

  // Fallback to legacy workType for backward compatibility
  if (worker.workType && worker.workType.length > 0) {
    // Map new service types to legacy work types
    const serviceDefinition = AVAILABLE_SERVICES.find(s => s.name === serviceType);
    if (serviceDefinition) {
      return worker.workType.includes(serviceDefinition.workType);
    }
  }

  return false;
}

// ═══════════════════════════════════════════════════════════════
// LEGACY MATCHING (kept for backward compatibility)
// ═══════════════════════════════════════════════════════════════

/**
 * Find the closest available worker for a given work type and location
 * Returns array of workers sorted by distance (closest first)
 * @deprecated Use findEligibleWorkers for new service-based matching
 */
export async function findClosestWorkers(
  workType: WorkType,
  jobLocation: Location
): Promise<{ worker: Worker; distance: number }[]> {
  const availableWorkers = await getAvailableWorkersByType(workType);

  const workersWithDistance = availableWorkers.map((worker) => ({
    worker,
    distance: calculateDistance(jobLocation, worker.location),
  }));

  // Sort by distance (closest first)
  workersWithDistance.sort((a, b) => a.distance - b.distance);

  return workersWithDistance;
}

/**
 * Find the single closest available worker
 * @deprecated Use findEligibleWorkers for new service-based matching
 */
export async function findClosestWorker(
  workType: WorkType,
  jobLocation: Location
): Promise<{ worker: Worker; distance: number } | null> {
  const workers = await findClosestWorkers(workType, jobLocation);
  return workers.length > 0 ? workers[0] : null;
}

// ═══════════════════════════════════════════════════════════════
// NEW SERVICE-BASED MATCHING
// ═══════════════════════════════════════════════════════════════

export interface WorkerMatch {
  worker: Worker;
  distance: number;
  eligibility: EligibilityResult;
}

/**
 * Find eligible workers for a job based on service type, location, and requirements
 * Returns workers sorted by: eligibility first, then by tier (higher first), then by distance
 */
export async function findEligibleWorkers(
  serviceType: ServiceType,
  serviceCategory: ServiceCategory,
  jobLocation: Location,
  requiresTools: boolean = false,
  toolsRequired: ToolKitLevel = 'none'
): Promise<WorkerMatch[]> {
  // Get all available workers for this service type
  const availableWorkers = await getAvailableWorkersByServiceType(serviceType, serviceCategory);

  console.log(`[Matching] Found ${availableWorkers.length} available workers for ${serviceType}`);

  // Calculate distance and eligibility for each worker
  const workersWithDetails: WorkerMatch[] = availableWorkers.map((worker) => ({
    worker,
    distance: calculateDistance(jobLocation, worker.location),
    eligibility: checkWorkerEligibility(worker, serviceType, serviceCategory, requiresTools, toolsRequired),
  }));

  // Filter to only eligible workers
  const eligibleWorkers = workersWithDetails.filter(w => w.eligibility.eligible);

  console.log(`[Matching] ${eligibleWorkers.length} workers are eligible`);

  // Sort by:
  // 1. Tier (higher tier first - more qualified)
  // 2. Distance (closer first)
  eligibleWorkers.sort((a, b) => {
    // Higher tier is better
    const tierDiff = (b.worker.tier || 0) - (a.worker.tier || 0);
    if (tierDiff !== 0) return tierDiff;

    // Closer distance is better
    return a.distance - b.distance;
  });

  return eligibleWorkers;
}

/**
 * Find the best eligible worker for a job
 */
export async function findBestWorker(
  serviceType: ServiceType,
  serviceCategory: ServiceCategory,
  jobLocation: Location,
  requiresTools: boolean = false,
  toolsRequired: ToolKitLevel = 'none'
): Promise<WorkerMatch | null> {
  const workers = await findEligibleWorkers(
    serviceType,
    serviceCategory,
    jobLocation,
    requiresTools,
    toolsRequired
  );

  return workers.length > 0 ? workers[0] : null;
}

/**
 * Find eligible workers for a Work object (convenience function)
 */
export async function findEligibleWorkersForJob(
  job: Work
): Promise<WorkerMatch[]> {
  // Use new service type if available, otherwise fall back to legacy
  if (job.serviceType && job.serviceCategory) {
    return findEligibleWorkers(
      job.serviceType,
      job.serviceCategory,
      job.locationOfWork,
      job.requiresTools || false,
      job.toolsRequired || 'none'
    );
  }

  // Fallback to legacy matching
  const legacyWorkers = await findClosestWorkers(job.typeOfWork, job.locationOfWork);
  return legacyWorkers.map(w => ({
    ...w,
    eligibility: { eligible: true, reasons: [] },
  }));
}
