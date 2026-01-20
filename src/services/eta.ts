import { Location } from '../types';
import { GOOGLE_MAPS_API_KEY } from '../config/firebase';

interface ETAResult {
  durationMinutes: number;
  distanceKm: number;
}

/**
 * Calculate ETA using Google Distance Matrix API
 * Returns estimated time in minutes
 */
export async function calculateETA(
  origin: Location,
  destination: Location
): Promise<ETAResult | null> {
  try {
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin.latitude},${origin.longitude}&destinations=${destination.latitude},${destination.longitude}&key=${GOOGLE_MAPS_API_KEY}&mode=driving`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status === 'OK' && data.rows[0]?.elements[0]?.status === 'OK') {
      const element = data.rows[0].elements[0];
      const durationSeconds = element.duration.value;
      const distanceMeters = element.distance.value;

      return {
        durationMinutes: Math.ceil(durationSeconds / 60),
        distanceKm: Number((distanceMeters / 1000).toFixed(2)),
      };
    }

    // Fallback: simple distance-based estimate
    return estimateETAFromDistance(origin, destination);
  } catch (error) {
    console.error('Error calculating ETA:', error);
    // Fallback to simple estimate
    return estimateETAFromDistance(origin, destination);
  }
}

/**
 * Fallback ETA calculation based on straight-line distance
 * Assumes average speed of 40 km/h
 */
function estimateETAFromDistance(origin: Location, destination: Location): ETAResult {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(destination.latitude - origin.latitude);
  const dLon = toRad(destination.longitude - origin.longitude);
  const lat1 = toRad(origin.latitude);
  const lat2 = toRad(destination.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = R * c;

  const averageSpeedKmh = 40;
  const durationMinutes = Math.ceil((distanceKm / averageSpeedKmh) * 60);

  return {
    durationMinutes,
    distanceKm: Number(distanceKm.toFixed(2)),
  };
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
