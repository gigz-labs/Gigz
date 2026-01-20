import { Worker, Location, WorkType } from '../types';
import { getAvailableWorkersByType } from './database';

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

/**
 * Find the closest available worker for a given work type and location
 * Returns array of workers sorted by distance (closest first)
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
 */
export async function findClosestWorker(
  workType: WorkType,
  jobLocation: Location
): Promise<{ worker: Worker; distance: number } | null> {
  const workers = await findClosestWorkers(workType, jobLocation);
  return workers.length > 0 ? workers[0] : null;
}
