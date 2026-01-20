/**
 * GigzPool Service
 *
 * GigzPool is a scheduled job marketplace that allows customers to post jobs in advance
 * and workers to browse and confirm them for future dates. Unlike instant jobs, GigzPool
 * jobs have a scheduled start time and require worker confirmation before assignment.
 *
 * == HOW IT WORKS ==
 *
 * 1. CUSTOMER FLOW:
 *    - Customer browses services and schedules a job for a future date/time
 *    - Job is created as a Work document with isGigzPool: true, status: 'scheduled_open'
 *    - Job shows only broad city location (privacy) until worker is confirmed and time is near
 *    - Customer can view upcoming jobs, edit details, or cancel (with refund rules)
 *    - When worker is within 30min of start time, customer can track job in real-time
 *
 * 2. WORKER FLOW:
 *    - Workers browse available GigzPool jobs filtered by their preferences (days, hours, distance)
 *    - Workers can "confirm" jobs to add them to their schedule
 *    - Conflict prevention: Cannot double-book or exceed 5 upcoming jobs
 *    - Workers can cancel confirmed jobs (penalties apply if <24hrs before start)
 *    - When within 30min of start, worker sees full address and can begin job
 *
 * 3. DAY-OF EXPERIENCE:
 *    - Work document transitions through existing job flow: EnRoute → Active → Completed
 *    - Both workerId and confirmedWorkerId are set for compatibility
 *    - Earnings and history work automatically through existing systems
 *
 * 4. PENALTIES & SUSPENSIONS:
 *    - Late cancellations (<24hrs): Increment gigzPoolCancellationCount
 *    - After 3 cancellations: Suspended for 7 days (suspendedUntil timestamp)
 *    - No-shows tracked (gigzPoolNoShowCount) - automated detection via Cloud Functions (TODO)
 *
 * 5. INTEGRATION WITH WORK DOCS:
 *    - GigzPool jobs ARE Work documents (not separate entities)
 *    - Special fields: isGigzPool, scheduledStartAt, scheduledEndAt, broadCity, confirmedWorkerId
 *    - Status flow: scheduled_open → scheduled_confirmed → (existing job statuses)
 */

import firebase from 'firebase/compat/app';
import { db } from '../config/firebase';
import { Work, Worker, Location, WorkType, PriceCalculation } from '../types';
import { getWorker } from './database';

// ===== CREATE =====

/**
 * Create a GigzPool job
 */
export async function createGigzPoolJob(
  customerId: string,
  typeOfWork: WorkType,
  locationOfWork: Location,
  broadCity: string,
  scheduledStartAt: number,
  durationOfWork: number,
  price: number,
  priceBreakdown: PriceCalculation,
  customerNotes?: string,
  maxWorkers: number = 1
): Promise<string> {
  const scheduledEndAt = scheduledStartAt + (durationOfWork * 3600000);

  const docRef = db.collection('work').doc();
  await docRef.set({
    id: docRef.id,
    customerId,
    typeOfWork,
    locationOfWork,
    broadCity,
    scheduledStartAt,
    scheduledEndAt,
    durationOfWork,
    price,
    priceBreakdown,
    customerNotes: customerNotes || '',
    maxWorkers,
    isGigzPool: true,
    status: 'scheduled_open',
    date: Date.now(),
    hiddenByWorkerIds: [],
  });

  console.log('[GigzPool] Created job:', docRef.id);
  return docRef.id;
}

// ===== QUERY =====

/**
 * Get customer's upcoming GigzPool jobs
 */
export async function getCustomerUpcomingJobs(customerId: string): Promise<Work[]> {
  const snapshot = await db.collection('work')
    .where('customerId', '==', customerId)
    .where('isGigzPool', '==', true)
    .where('status', 'in', ['scheduled_open', 'scheduled_confirmed'])
    .orderBy('scheduledStartAt', 'asc')
    .get();

  return snapshot.docs.map(doc => doc.data() as Work);
}

/**
 * Subscribe to customer's upcoming GigzPool jobs (real-time)
 */
export function subscribeToCustomerUpcomingJobs(
  customerId: string,
  callback: (jobs: Work[]) => void
): () => void {
  return db.collection('work')
    .where('customerId', '==', customerId)
    .where('isGigzPool', '==', true)
    .where('status', 'in', ['scheduled_open', 'scheduled_confirmed'])
    .orderBy('scheduledStartAt', 'asc')
    .onSnapshot((snapshot) => {
      const jobs = snapshot.docs.map(doc => doc.data() as Work);
      callback(jobs);
    });
}

/**
 * Get available GigzPool jobs for a worker to browse
 * Filters:
 * - isGigzPool = true
 * - status = 'scheduled_open'
 * - typeOfWork matches worker's workType
 * - not in hiddenByWorkerIds
 * - scheduledStartAt is in the future
 */
export async function getAvailableGigzPoolJobs(workerId: string): Promise<Work[]> {
  const worker = await getWorker(workerId);
  if (!worker) return [];

  const now = Date.now();
  const snapshot = await db.collection('work')
    .where('isGigzPool', '==', true)
    .where('status', '==', 'scheduled_open')
    .where('scheduledStartAt', '>', now)
    .get();

  // Client-side filtering
  return snapshot.docs
    .map(doc => doc.data() as Work)
    .filter(job => {
      // Must match worker's work types
      if (!worker.workType.includes(job.typeOfWork)) return false;

      // Must not be hidden by this worker
      if (job.hiddenByWorkerIds?.includes(workerId)) return false;

      // Optional: Filter by distance (if we want to implement this)
      // const distance = calculateDistance(worker.location, job.locationOfWork);
      // if (worker.maxDistanceKm && distance > worker.maxDistanceKm) return false;

      return true;
    })
    .sort((a, b) => a.scheduledStartAt! - b.scheduledStartAt!);
}

/**
 * Subscribe to available GigzPool jobs for a worker (real-time)
 */
export function subscribeToAvailableGigzPoolJobs(
  workerId: string,
  callback: (jobs: Work[]) => void
): () => void {
  // Note: We can't do all filtering server-side due to Firestore limitations
  // So we subscribe to all open jobs and filter client-side
  const now = Date.now();

  return db.collection('work')
    .where('isGigzPool', '==', true)
    .where('status', '==', 'scheduled_open')
    .where('scheduledStartAt', '>', now)
    .onSnapshot(async (snapshot) => {
      const worker = await getWorker(workerId);
      if (!worker) {
        callback([]);
        return;
      }

      const jobs = snapshot.docs
        .map(doc => doc.data() as Work)
        .filter(job => {
          // Must match worker's work types
          if (!worker.workType.includes(job.typeOfWork)) return false;

          // Must not be hidden by this worker
          if (job.hiddenByWorkerIds?.includes(workerId)) return false;

          // Filter by preferred days
          if (worker.preferredDays && worker.preferredDays.length > 0 && job.scheduledStartAt) {
            const jobDay = new Date(job.scheduledStartAt).getDay();
            if (!worker.preferredDays.includes(jobDay)) return false;
          }

          // Filter by preferred hours
          if (job.scheduledStartAt) {
            const jobStartHour = new Date(job.scheduledStartAt).getHours();

            // If worker has preferred start hour, filter out jobs starting too early
            if (worker.preferredStartHour !== undefined && jobStartHour < worker.preferredStartHour) {
              return false;
            }

            // If worker has preferred end hour, filter out jobs that would end too late
            if (worker.preferredEndHour !== undefined && job.scheduledEndAt) {
              const jobEndHour = new Date(job.scheduledEndAt).getHours();
              // Allow some flexibility - if job ends within 1 hour of preference, still show it
              if (jobEndHour > worker.preferredEndHour + 1) {
                return false;
              }
            }
          }

          return true;
        })
        .sort((a, b) => a.scheduledStartAt! - b.scheduledStartAt!);

      callback(jobs);
    });
}

/**
 * Get worker's confirmed GigzPool jobs (their schedule)
 */
export async function getWorkerScheduledJobs(workerId: string): Promise<Work[]> {
  const snapshot = await db.collection('work')
    .where('confirmedWorkerId', '==', workerId)
    .where('isGigzPool', '==', true)
    .where('status', '==', 'scheduled_confirmed')
    .orderBy('scheduledStartAt', 'asc')
    .get();

  return snapshot.docs.map(doc => doc.data() as Work);
}

/**
 * Subscribe to worker's confirmed jobs (real-time)
 */
export function subscribeToWorkerScheduledJobs(
  workerId: string,
  callback: (jobs: Work[]) => void
): () => void {
  return db.collection('work')
    .where('confirmedWorkerId', '==', workerId)
    .where('isGigzPool', '==', true)
    .where('status', '==', 'scheduled_confirmed')
    .orderBy('scheduledStartAt', 'asc')
    .onSnapshot((snapshot) => {
      const jobs = snapshot.docs.map(doc => doc.data() as Work);
      callback(jobs);
    });
}

/**
 * Get jobs that worker has hidden
 */
export async function getHiddenGigzPoolJobs(workerId: string): Promise<Work[]> {
  const snapshot = await db.collection('work')
    .where('isGigzPool', '==', true)
    .where('status', '==', 'scheduled_open')
    .where('hiddenByWorkerIds', 'array-contains', workerId)
    .get();

  return snapshot.docs.map(doc => doc.data() as Work);
}

// ===== ACTIONS =====

/**
 * Worker confirms a GigzPool job
 * Uses Firestore transaction to prevent double-booking
 */
export async function confirmGigzPoolJob(jobId: string, workerId: string): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    // Check if worker exists and is Gigz Ready certified
    const worker = await getWorker(workerId);
    if (!worker) {
      return {
        success: false,
        message: 'Worker not found.'
      };
    }

    // GIGZ READY ENFORCEMENT: Check if worker is certified
    const isGigzReadyCertified =
      worker.gigzReady?.courseCompleted &&
      worker.gigzReady?.exam?.lastResult === 'passed';

    if (!isGigzReadyCertified) {
      return {
        success: false,
        message: 'You must complete Gigz Ready Assignment to accept jobs.'
      };
    }

    // Check if worker is suspended
    if (worker.suspendedUntil && worker.suspendedUntil > Date.now()) {
      const daysLeft = Math.ceil((worker.suspendedUntil - Date.now()) / (1000 * 60 * 60 * 24));
      return {
        success: false,
        message: `Your account is suspended for ${daysLeft} more day(s) due to late cancellations.`
      };
    }

    // Get the job to check timing
    const jobDoc = await db.collection('work').doc(jobId).get();
    if (!jobDoc.exists) {
      return { success: false, message: 'Job not found' };
    }
    const newJob = jobDoc.data() as Work;

    // Check limit: max 5 upcoming confirmed jobs
    const upcomingJobsSnapshot = await db.collection('work')
      .where('confirmedWorkerId', '==', workerId)
      .where('isGigzPool', '==', true)
      .where('status', '==', 'scheduled_confirmed')
      .where('scheduledStartAt', '>', Date.now())
      .get();

    if (upcomingJobsSnapshot.size >= 5) {
      return {
        success: false,
        message: 'You already have 5 upcoming jobs scheduled. Please complete some before booking more.'
      };
    }

    // Check for time conflicts with existing confirmed jobs
    const existingJobs = upcomingJobsSnapshot.docs.map(doc => doc.data() as Work);

    for (const existingJob of existingJobs) {
      // Check if time windows overlap
      // Jobs overlap if: newStart < existingEnd AND newEnd > existingStart
      const newStart = newJob.scheduledStartAt!;
      const newEnd = newJob.scheduledEndAt!;
      const existingStart = existingJob.scheduledStartAt!;
      const existingEnd = existingJob.scheduledEndAt!;

      if (newStart < existingEnd && newEnd > existingStart) {
        return {
          success: false,
          message: 'You already have a job scheduled during this time. Please check your schedule.'
        };
      }
    }

    await db.runTransaction(async (transaction) => {
      const jobRef = db.collection('work').doc(jobId);
      const jobDoc = await transaction.get(jobRef);

      if (!jobDoc.exists) {
        throw new Error('Job not found');
      }

      const job = jobDoc.data() as Work;

      // Check if job is still open
      if (job.status !== 'scheduled_open') {
        throw new Error('Job is no longer available');
      }

      // Check if job is already confirmed by another worker
      if (job.confirmedWorkerId && job.confirmedWorkerId !== workerId) {
        throw new Error('Job was just confirmed by another worker');
      }

      // Confirm the job
      // Set both workerId and confirmedWorkerId to ensure compatibility with existing worker flow
      transaction.update(jobRef, {
        workerId: workerId,
        confirmedWorkerId: workerId,
        status: 'scheduled_confirmed',
        workerMatchedAt: Date.now(),
        gigzPoolJobId: jobId, // Reference to self for tracking
      });
    });

    console.log('[GigzPool] Job confirmed:', jobId, 'by worker:', workerId);
    return { success: true, message: 'Job confirmed successfully!' };
  } catch (error: any) {
    console.error('[GigzPool] Error confirming job:', error);
    return { success: false, message: error.message || 'Failed to confirm job' };
  }
}

/**
 * Worker hides a GigzPool job
 */
export async function hideGigzPoolJob(jobId: string, workerId: string): Promise<void> {
  const jobRef = db.collection('work').doc(jobId);
  await jobRef.update({
    hiddenByWorkerIds: firebase.firestore.FieldValue.arrayUnion(workerId) as any,
  });
  console.log('[GigzPool] Job hidden:', jobId, 'for worker:', workerId);
}

/**
 * Worker unhides a previously hidden job
 */
export async function unhideGigzPoolJob(jobId: string, workerId: string): Promise<void> {
  const jobRef = db.collection('work').doc(jobId);
  await jobRef.update({
    hiddenByWorkerIds: firebase.firestore.FieldValue.arrayRemove(workerId) as any,
  });
  console.log('[GigzPool] Job unhidden:', jobId, 'for worker:', workerId);
}

/**
 * Customer cancels a GigzPool job
 * Returns refund info
 */
export async function cancelGigzPoolJob(jobId: string): Promise<{
  refundPercentage: number;
  refundAmount: number;
}> {
  const jobRef = db.collection('work').doc(jobId);
  const jobDoc = await jobRef.get();

  if (!jobDoc.exists) {
    throw new Error('Job not found');
  }

  const job = jobDoc.data() as Work;
  const now = Date.now();
  const hoursUntilStart = (job.scheduledStartAt! - now) / (1000 * 60 * 60);

  let refundPercentage = 0;

  // Refund logic:
  // - No worker confirmed: 100% refund
  // - Worker confirmed, ≥24hrs before start: 80% refund
  // - Worker confirmed, <24hrs before start: 0% refund

  if (!job.confirmedWorkerId) {
    refundPercentage = 100;
  } else if (hoursUntilStart >= 24) {
    refundPercentage = 80;
  } else {
    refundPercentage = 0;
  }

  const refundAmount = (job.price * refundPercentage) / 100;

  await jobRef.update({
    status: 'scheduled_cancelled',
    cancelledAt: Date.now(),
    refundPercentage,
    refundAmount,
  });

  console.log('[GigzPool] Job cancelled:', jobId, `Refund: ${refundPercentage}%`);
  return { refundPercentage, refundAmount };
}

/**
 * Worker cancels a confirmed GigzPool job
 * Reopens job to other workers
 * Applies penalty if too late
 */
export async function workerCancelGigzPoolJob(jobId: string, workerId: string): Promise<{
  success: boolean;
  penalty: boolean;
  message: string;
}> {
  const jobRef = db.collection('work').doc(jobId);
  const jobDoc = await jobRef.get();

  if (!jobDoc.exists) {
    return { success: false, penalty: false, message: 'Job not found' };
  }

  const job = jobDoc.data() as Work;
  const now = Date.now();
  const hoursUntilStart = (job.scheduledStartAt! - now) / (1000 * 60 * 60);

  // Check if this worker is the confirmed worker
  if (job.confirmedWorkerId !== workerId) {
    return { success: false, penalty: false, message: 'You are not assigned to this job' };
  }

  // Penalty logic:
  // - ≥24hrs before start: No penalty
  // - <24hrs before start: Penalty

  const penalty = hoursUntilStart < 24;

  // Reopen job to other workers
  await jobRef.update({
    confirmedWorkerId: firebase.firestore.FieldValue.delete() as any,
    status: 'scheduled_open',
    workerCancelledAt: Date.now(),
  });

  // Apply penalty to worker
  if (penalty) {
    const workerRef = db.collection('workers').doc(workerId);
    const workerDoc = await workerRef.get();
    const worker = workerDoc.data() as Worker;

    const newCancellationCount = (worker.gigzPoolCancellationCount || 0) + 1;

    const updates: any = {
      gigzPoolCancellationCount: newCancellationCount,
    };

    // Suspend if 3 or more cancellations
    if (newCancellationCount >= 3) {
      updates.suspendedUntil = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days
    }

    await workerRef.update(updates);

    console.log('[GigzPool] Worker cancelled with penalty:', workerId, 'Count:', newCancellationCount);

    return {
      success: true,
      penalty: true,
      message: `Job cancelled. You have ${newCancellationCount} late cancellation(s).${newCancellationCount >= 3 ? ' Your account is suspended for 7 days.' : ''}`,
    };
  }

  console.log('[GigzPool] Worker cancelled without penalty:', workerId);

  return {
    success: true,
    penalty: false,
    message: 'Job cancelled successfully. No penalty applied.',
  };
}

// TODO: Implement no-show detection with Cloud Functions
// - Create a scheduled function that runs periodically (e.g., every 15 minutes)
// - Query for jobs with status 'scheduled_confirmed' where scheduledStartAt is in the past
// - Check if worker transitioned to 'en_route' or 'arrived' within grace period (e.g., 30 min after start)
// - If no transition detected:
//   - Increment worker.gigzPoolNoShowCount
//   - If gigzPoolNoShowCount >= 2, set suspendedUntil to now + 14 days
//   - Mark job as 'scheduled_cancelled' with noShow flag
//   - Notify customer and process refund

/**
 * Update a GigzPool job (for customer edits)
 */
export async function updateGigzPoolJob(jobId: string, updates: Partial<Work>): Promise<void> {
  const jobRef = db.collection('work').doc(jobId);
  await jobRef.update(updates);
  console.log('[GigzPool] Job updated:', jobId);
}

// ===== ADDRESS REVEAL =====

/**
 * Check if address should be revealed to worker
 * Reveals if: worker confirmed AND within 30 min of start
 */
export function shouldRevealAddress(job: Work, workerId: string): boolean {
  if (!job.isGigzPool) return true; // Instant jobs always show address
  if (job.confirmedWorkerId !== workerId) return false; // Not confirmed by this worker

  const now = Date.now();
  const minutesUntilStart = (job.scheduledStartAt! - now) / (1000 * 60);

  return minutesUntilStart <= 30; // Reveal if within 30 minutes
}

/**
 * Reveal exact address to confirmed worker
 */
export async function revealAddress(jobId: string): Promise<void> {
  await db.collection('work').doc(jobId).update({
    exactAddressRevealedAt: Date.now(),
  });
  console.log('[GigzPool] Address revealed for job:', jobId);
}

// ===== HELPERS =====

/**
 * Extract city from full address
 * e.g., "123 Main St, Toronto, ON M1M 1M1" -> "Toronto, ON"
 */
export function extractBroadCity(address: string): string {
  // Simple extraction: take last 2 parts after comma
  const parts = address.split(',').map(s => s.trim());
  if (parts.length >= 2) {
    // Get second-to-last and last part
    const city = parts[parts.length - 2];
    const province = parts[parts.length - 1].split(' ')[0]; // Get province code (ON, BC, etc.)
    return `${city}, ${province}`;
  }
  return address;
}
