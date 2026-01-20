import { db } from '../services/database';
import { Work } from '../types';

/**
 * Utility function to fix completed jobs that are missing completedAt timestamp
 * This should be run once to migrate old data
 */
export async function fixCompletedJobsWithoutTimestamp(workerId: string): Promise<void> {
  try {
    console.log('[FixJobs] Checking for completed jobs without completedAt timestamp...');

    const querySnapshot = await db
      .collection('work')
      .where('workerId', '==', workerId)
      .where('status', '==', 'completed')
      .get();

    let fixedCount = 0;

    for (const doc of querySnapshot.docs) {
      const job = doc.data() as Work;

      // If job is completed but doesn't have completedAt, set it to the job's date
      if (!job.completedAt) {
        console.log('[FixJobs] Fixing job', job.id, 'setting completedAt to', job.date);
        await db.collection('work').doc(job.id).update({
          completedAt: job.date,
        });
        fixedCount++;
      }
    }

    console.log('[FixJobs] Fixed', fixedCount, 'jobs');
  } catch (error) {
    console.error('[FixJobs] Error fixing jobs:', error);
  }
}
