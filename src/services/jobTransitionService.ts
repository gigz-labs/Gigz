import { db } from '../config/firebase';
import { Work } from '../types';
import { updateWork } from './database';
import { revealAddress } from './gigzPoolService';

/**
 * Background service to transition GigzPool jobs to instant flow
 *
 * This should be called:
 * - Option 1: Client-side - when worker opens app (run this check)
 * - Option 2: Backend cron job (ideal for production)
 * - Option 3: Cloud Function triggered on a schedule
 *
 * Transitions jobs that are:
 * - GigzPool jobs (isGigzPool = true)
 * - Status: scheduled_confirmed
 * - Within 30 minutes of start time
 */
export async function transitionScheduledJobsToActive(): Promise<void> {
  const now = Date.now();
  const thirtyMinutesFromNow = now + (30 * 60 * 1000);

  try {
    // Query jobs that should transition
    const snapshot = await db.collection('work')
      .where('isGigzPool', '==', true)
      .where('status', '==', 'scheduled_confirmed')
      .where('scheduledStartAt', '<=', thirtyMinutesFromNow)
      .where('scheduledStartAt', '>', now - (24 * 60 * 60 * 1000)) // Not more than 24hrs in the past
      .get();

    console.log(`[JobTransition] Found ${snapshot.size} job(s) to transition`);

    for (const doc of snapshot.docs) {
      const job = doc.data() as Work;

      // Double-check we have a confirmed worker
      if (!job.confirmedWorkerId) {
        console.log(`[JobTransition] Skipping job ${job.id} - no confirmed worker`);
        continue;
      }

      console.log(`[JobTransition] Transitioning job ${job.id} to en_route`);

      // Transition to en_route status (worker should head to location)
      await updateWork(job.id, {
        status: 'en_route',
        acceptedAt: job.workerMatchedAt, // Use original confirmation time
        workerId: job.confirmedWorkerId, // Set workerId for instant flow
      });

      // Reveal exact address
      if (!job.exactAddressRevealedAt) {
        await revealAddress(job.id);
      }

      console.log(`[JobTransition] Successfully transitioned job ${job.id}`);
    }
  } catch (error) {
    console.error('[JobTransition] Error transitioning jobs:', error);
  }
}

/**
 * Check if a specific job should be transitioned
 * Useful for checking a single job instead of querying all
 */
export function shouldTransitionJob(job: Work): boolean {
  if (!job.isGigzPool) return false;
  if (job.status !== 'scheduled_confirmed') return false;
  if (!job.confirmedWorkerId) return false;
  if (!job.scheduledStartAt) return false;

  const now = Date.now();
  const minutesUntilStart = (job.scheduledStartAt - now) / (1000 * 60);

  // Transition if within 30 minutes of start
  return minutesUntilStart <= 30 && minutesUntilStart >= -60; // Allow up to 1 hour past start
}
