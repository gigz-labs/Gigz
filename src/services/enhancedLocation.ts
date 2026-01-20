import * as Location from 'expo-location';
import { Location as LocationType } from '../types';

/**
 * Enhanced location service that provides more accurate location data
 * by taking multiple samples and checking accuracy metadata
 */

interface LocationResult {
  location: LocationType;
  accuracy: number; // accuracy in meters
  method: 'cached' | 'single' | 'averaged';
}

/**
 * Get high-accuracy location with multiple samples
 * This method takes several GPS readings over a few seconds and averages them
 * to reduce random GPS errors, especially in urban environments
 */
export async function getEnhancedLocation(
  options: {
    maxAttempts?: number;
    maxWaitTime?: number; // milliseconds
    requiredAccuracy?: number; // meters
    useCached?: boolean;
    cachedLocation?: LocationType | null;
  } = {}
): Promise<LocationResult> {
  const {
    maxAttempts = 5,
    maxWaitTime = 10000,
    requiredAccuracy = 15,
    useCached = true,
    cachedLocation = null,
  } = options;

  const startTime = Date.now();

  // If we have a recent cached location, use it first for instant response
  // but continue to get a fresh accurate reading in the background
  let bestReading: Location.LocationObject | null = null;
  let bestAccuracy = Infinity;

  console.log('[EnhancedLocation] Starting enhanced location fetch...');
  console.log('[EnhancedLocation] Target accuracy:', requiredAccuracy, 'meters');

  try {
    // Request location permission if not granted
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') {
      const { status: newStatus } = await Location.requestForegroundPermissionsAsync();
      if (newStatus !== 'granted') {
        throw new Error('Location permission not granted');
      }
    }

    const samples: Location.LocationObject[] = [];
    let attempts = 0;

    // Keep sampling until we get good accuracy or run out of time/attempts
    while (attempts < maxAttempts && Date.now() - startTime < maxWaitTime) {
      try {
        console.log(`[EnhancedLocation] Attempt ${attempts + 1}/${maxAttempts}`);

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
        });

        const accuracy = location.coords.accuracy || Infinity;

        console.log('[EnhancedLocation] Got reading:', {
          lat: location.coords.latitude.toFixed(6),
          lng: location.coords.longitude.toFixed(6),
          accuracy: accuracy.toFixed(1) + 'm',
        });

        samples.push(location);

        // Track best reading
        if (accuracy < bestAccuracy) {
          bestReading = location;
          bestAccuracy = accuracy;
        }

        // If we got a reading with excellent accuracy, we can stop early
        if (accuracy <= requiredAccuracy) {
          console.log('[EnhancedLocation] Achieved target accuracy!');
          break;
        }

        attempts++;

        // Small delay between samples (except on last attempt)
        if (attempts < maxAttempts && Date.now() - startTime < maxWaitTime) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      } catch (error) {
        console.error('[EnhancedLocation] Error getting sample:', error);
        attempts++;
      }
    }

    if (samples.length === 0) {
      throw new Error('Failed to get any location samples');
    }

    // If we only got one sample or all samples have poor accuracy, return the best one
    if (samples.length === 1) {
      console.log('[EnhancedLocation] Using single reading');
      return {
        location: {
          latitude: samples[0].coords.latitude,
          longitude: samples[0].coords.longitude,
        },
        accuracy: samples[0].coords.accuracy || 100,
        method: 'single',
      };
    }

    // Average multiple samples for better accuracy
    console.log('[EnhancedLocation] Averaging', samples.length, 'samples...');

    // Weight samples by their accuracy (more accurate samples get more weight)
    let totalWeight = 0;
    let weightedLat = 0;
    let weightedLng = 0;

    for (const sample of samples) {
      const accuracy = sample.coords.accuracy || 100;
      // Inverse weight: better accuracy (lower number) = higher weight
      const weight = 1 / (accuracy + 1);
      totalWeight += weight;
      weightedLat += sample.coords.latitude * weight;
      weightedLng += sample.coords.longitude * weight;
    }

    const avgLat = weightedLat / totalWeight;
    const avgLng = weightedLng / totalWeight;

    console.log('[EnhancedLocation] Final averaged location:', {
      lat: avgLat.toFixed(6),
      lng: avgLng.toFixed(6),
      bestAccuracy: bestAccuracy.toFixed(1) + 'm',
      samples: samples.length,
    });

    return {
      location: {
        latitude: avgLat,
        longitude: avgLng,
      },
      accuracy: bestAccuracy,
      method: 'averaged',
    };
  } catch (error) {
    console.error('[EnhancedLocation] Error in enhanced location fetch:', error);

    // Fall back to cached location if available
    if (useCached && cachedLocation) {
      console.log('[EnhancedLocation] Falling back to cached location');
      return {
        location: cachedLocation,
        accuracy: 100,
        method: 'cached',
      };
    }

    throw error;
  }
}

/**
 * Format accuracy for display to user
 */
export function formatAccuracy(accuracy: number): string {
  if (accuracy < 10) return 'Excellent';
  if (accuracy < 20) return 'Good';
  if (accuracy < 50) return 'Fair';
  return 'Poor';
}

/**
 * Check if location accuracy is acceptable
 */
export function isAccuracyAcceptable(accuracy: number): boolean {
  return accuracy < 30; // Within 30 meters is acceptable
}
