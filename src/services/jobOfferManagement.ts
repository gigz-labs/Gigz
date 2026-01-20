import { updateWork, getWork } from './database';
import { findClosestWorkers, findEligibleWorkersForJob, WorkerMatch } from './matching';
import { WorkType, Location, Work, ServiceType, ServiceCategory, ToolKitLevel } from '../types';
import firebase from 'firebase/compat/app';

const OFFER_TIMEOUT_MS = 15000; // 15 seconds

/**
 * Assigns a job to the next available worker
 * Excludes workers who were previously offered the job
 * Supports both legacy workType and new service-based matching
 */
export async function assignJobToNextWorker(
  jobId: string,
  workType: WorkType,
  jobLocation: Location,
  previouslyOfferedTo: string[] = [],
  // New optional params for service-based matching
  serviceType?: ServiceType,
  serviceCategory?: ServiceCategory,
  requiresTools?: boolean,
  toolsRequired?: ToolKitLevel
): Promise<{ workerId: string | null; hasMoreWorkers: boolean }> {
  try {
    let eligibleWorkers: WorkerMatch[];

    // Use new service-based matching if service type is provided
    if (serviceType && serviceCategory) {
      const job = await getWork(jobId);
      if (job) {
        const allEligible = await findEligibleWorkersForJob(job);
        // Filter out workers who were already offered this job
        eligibleWorkers = allEligible.filter(
          (w) => !previouslyOfferedTo.includes(w.worker.id)
        );
        console.log(`[JobOffer] Service-based matching: ${eligibleWorkers.length} eligible workers for ${serviceType}`);
      } else {
        eligibleWorkers = [];
      }
    } else {
      // Fallback to legacy workType-based matching
      const workers = await findClosestWorkers(workType, jobLocation);
      // Convert to WorkerMatch format
      eligibleWorkers = workers
        .filter((w) => !previouslyOfferedTo.includes(w.worker.id))
        .map(w => ({
          ...w,
          eligibility: { eligible: true, reasons: [] },
        }));
      console.log(`[JobOffer] Legacy matching: ${eligibleWorkers.length} eligible workers for ${workType}`);
    }

    if (eligibleWorkers.length === 0) {
      // No more workers available
      console.log(`[JobOffer] No eligible workers found for job ${jobId}`);
      return { workerId: null, hasMoreWorkers: false };
    }

    // Assign to best eligible worker (already sorted by tier then distance)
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
      `[JobOffer] Assigned job ${jobId} to worker ${nextWorker.worker.id} (tier ${nextWorker.worker.tier || 0}, ${nextWorker.distance.toFixed(1)}km away). Expires at ${new Date(offerExpiresAt).toISOString()}`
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

    // Try to assign to next worker using new or legacy matching
    const result = await assignJobToNextWorker(
      jobId,
      job.typeOfWork,
      job.locationOfWork,
      job.previouslyOfferedTo || [],
      // Pass new service-based params if available
      job.serviceType,
      job.serviceCategory,
      job.requiresTools,
      job.toolsRequired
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
 * Supports both legacy workType and new service-based matching
 */
export async function initiateJobOffer(
  jobId: string,
  workType: WorkType,
  jobLocation: Location,
  // New optional params for service-based matching
  serviceType?: ServiceType,
  serviceCategory?: ServiceCategory,
  requiresTools?: boolean,
  toolsRequired?: ToolKitLevel
): Promise<{ success: boolean; message: string }> {
  const result = await assignJobToNextWorker(
    jobId,
    workType,
    jobLocation,
    [],
    serviceType,
    serviceCategory,
    requiresTools,
    toolsRequired
  );

  if (!result.workerId) {
    // Provide more specific error message for service-based jobs
    if (serviceType) {
      return {
        success: false,
        message: `No workers are currently available for ${serviceType}. They may not have the required certifications or tools. Please try again later.`,
      };
    }
    return {
      success: false,
      message: 'No workers are currently available for this job type. Please try again later.',
    };
  }

  return {
    success: true,
    message: result.hasMoreWorkers
      ? 'Job offer sent to the best matching worker.'
      : 'Job offer sent to the only available qualified worker.',
  };
}

/**
 * Initializes job offer using a Work object (convenience function)
 */
export async function initiateJobOfferForWork(
  job: Work
): Promise<{ success: boolean; message: string }> {
  return initiateJobOffer(
    job.id,
    job.typeOfWork,
    job.locationOfWork,
    job.serviceType,
    job.serviceCategory,
    job.requiresTools,
    job.toolsRequired
  );
}
