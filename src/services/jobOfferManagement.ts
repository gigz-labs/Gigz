import { updateWork, getWork } from './database';
import { findClosestWorkers } from './matching';
import { WorkType, Location } from '../types';
import firebase from 'firebase/compat/app';

const OFFER_TIMEOUT_MS = 15000; // 15 seconds

/**
 * Assigns a job to the next available worker
 * Excludes workers who were previously offered the job
 */
export async function assignJobToNextWorker(
  jobId: string,
  workType: WorkType,
  jobLocation: Location,
  previouslyOfferedTo: string[] = []
): Promise<{ workerId: string | null; hasMoreWorkers: boolean }> {
  try {
    // Get all available workers sorted by distance
    const workers = await findClosestWorkers(workType, jobLocation);

    // Filter out workers who were already offered this job
    const eligibleWorkers = workers.filter(
      (w) => !previouslyOfferedTo.includes(w.worker.id)
    );

    if (eligibleWorkers.length === 0) {
      // No more workers available
      return { workerId: null, hasMoreWorkers: false };
    }

    // Assign to closest eligible worker
    const nextWorker = eligibleWorkers[0];
    const offerExpiresAt = Date.now() + OFFER_TIMEOUT_MS;
    const updatedPreviouslyOfferedTo = [...previouslyOfferedTo, nextWorker.worker.id];

    await updateWork(jobId, {
      workerId: nextWorker.worker.id,
      status: 'pending_worker_response',
      offerExpiresAt,
      previouslyOfferedTo: updatedPreviouslyOfferedTo,
      workerMatchedAt: Date.now(),
    });

    console.log(
      `[JobOffer] Assigned job ${jobId} to worker ${nextWorker.worker.id}. Expires at ${new Date(offerExpiresAt).toISOString()}`
    );

    return {
      workerId: nextWorker.worker.id,
      hasMoreWorkers: eligibleWorkers.length > 1,
    };
  } catch (error) {
    console.error('[JobOffer] Error assigning job to next worker:', error);
    return { workerId: null, hasMoreWorkers: false };
  }
}

/**
 * Handles when a job offer expires
 * Reassigns to next worker or marks as no workers available
 */
async function handleOfferExpiration(jobId: string): Promise<void> {
  try {
    const job = await getWork(jobId);

    if (!job) {
      console.log(`[JobOffer] Job ${jobId} not found`);
      return;
    }

    // If job is no longer pending response, it was already accepted/declined
    if (job.status !== 'pending_worker_response') {
      console.log(`[JobOffer] Job ${jobId} status is ${job.status}, not pending`);
      return;
    }

    // Check if offer actually expired
    if (job.offerExpiresAt && Date.now() < job.offerExpiresAt) {
      console.log(`[JobOffer] Job ${jobId} offer has not expired yet`);
      return;
    }

    console.log(`[JobOffer] Job ${jobId} offer expired, reassigning...`);

    // Try to assign to next worker
    const result = await assignJobToNextWorker(
      jobId,
      job.typeOfWork,
      job.locationOfWork,
      job.previouslyOfferedTo || []
    );

    if (!result.hasMoreWorkers && !result.workerId) {
      // No more workers available - mark as declined and clear workerId
      console.log(`[JobOffer] No more workers available for job ${jobId}`);
      await updateWork(jobId, {
        status: 'declined',
        workerId: firebase.firestore.FieldValue.delete() as any,
      });
    }
  } catch (error) {
    console.error('[JobOffer] Error handling offer expiration:', error);
  }
}

/**
 * Initializes job offer to first available worker
 */
export async function initiateJobOffer(
  jobId: string,
  workType: WorkType,
  jobLocation: Location
): Promise<{ success: boolean; message: string }> {
  const result = await assignJobToNextWorker(jobId, workType, jobLocation, []);

  if (!result.workerId) {
    return {
      success: false,
      message: 'No workers are currently available for this job type. Please try again later.',
    };
  }

  return {
    success: true,
    message: 'Job offer sent to nearest worker.',
  };
}
