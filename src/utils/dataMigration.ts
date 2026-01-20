import { db } from '../config/firebase';
import { Worker, Work, WorkerTier } from '../types';
import { calculateWorkerTier, calculateWorkerBadges } from '../services/tierCalculation';

// ═══════════════════════════════════════════════════════════════
// DATA MIGRATION UTILITIES
// ═══════════════════════════════════════════════════════════════

/**
 * Migrates existing worker documents to new schema
 * Run this once when deploying the update
 *
 * This function:
 * 1. Adds new onboarding fields
 * 2. Converts workType to serviceCategories
 * 3. Initializes tools and certifications
 * 4. Calculates initial tier and badges
 */
export async function migrateWorkerData(): Promise<{
  success: boolean;
  migratedCount: number;
  skippedCount: number;
  errors: string[];
}> {
  console.log('[Migration] Starting worker data migration...');

  const errors: string[] = [];
  let migratedCount = 0;
  let skippedCount = 0;

  try {
    const workersSnapshot = await db.collection('workers').get();

    // Process in batches of 500 (Firestore limit)
    const batchSize = 500;
    let batch = db.batch();
    let batchCount = 0;

    for (const doc of workersSnapshot.docs) {
      const worker = doc.data() as any;

      // Skip if already migrated (has onboardingComplete field)
      if (worker.onboardingComplete !== undefined) {
        console.log(`[Migration] Worker ${doc.id} already migrated, skipping`);
        skippedCount++;
        continue;
      }

      try {
        // Build service categories from existing workType
        const workTypes = worker.workType || [];
        const serviceCategories = {
          standardLabour: workTypes.filter((t: string) =>
            ['Moving help', 'Moving Help', 'Landscaping', 'Packing', 'General Labour'].includes(t)
          ),
          skilledLabour: workTypes.filter((t: string) =>
            ['Furniture Assembly', 'Handyman'].includes(t)
          ),
          hospitality: [],
          quickGigz: [],
        };

        // Check if worker passed GigzReady
        const isGigzReadyPassed = worker.gigzReady?.exam?.lastResult === 'passed';

        // Build migration update
        const updates: Partial<Worker> = {
          // Onboarding status (existing workers are complete if they passed GigzReady)
          onboardingComplete: isGigzReadyPassed,
          onboardingStep: isGigzReadyPassed ? 'complete' : 'basic_info',

          // Service categories
          serviceCategories,

          // Tools (default to none if not set)
          tools: worker.tools || {
            hasBasicKit: false,
            hasHandyKit: false,
            verificationStatus: 'none',
          },

          // Certifications (default to none)
          certifications: worker.certifications || {
            smartServe: { status: 'none' },
            forklift: { status: 'none' },
            barReady: { examPassed: false, attempts: 0 },
          },

          // Calculate initial tier based on current status
          tier: (isGigzReadyPassed ? 1 : 0) as WorkerTier,

          // Calculate initial badges
          badges: isGigzReadyPassed ? ['gigzReady'] : [],
        };

        batch.update(doc.ref, updates);
        batchCount++;
        migratedCount++;

        // Commit batch when it reaches the limit
        if (batchCount >= batchSize) {
          await batch.commit();
          console.log(`[Migration] Committed batch of ${batchCount} workers`);
          batch = db.batch();
          batchCount = 0;
        }
      } catch (error: any) {
        errors.push(`Worker ${doc.id}: ${error.message}`);
      }
    }

    // Commit any remaining workers
    if (batchCount > 0) {
      await batch.commit();
      console.log(`[Migration] Committed final batch of ${batchCount} workers`);
    }

    console.log(`[Migration] Worker migration complete. Migrated: ${migratedCount}, Skipped: ${skippedCount}`);

    return {
      success: errors.length === 0,
      migratedCount,
      skippedCount,
      errors,
    };
  } catch (error: any) {
    console.error('[Migration] Fatal error during worker migration:', error);
    return {
      success: false,
      migratedCount,
      skippedCount,
      errors: [...errors, `Fatal: ${error.message}`],
    };
  }
}

/**
 * Migrates existing work documents to new schema
 */
export async function migrateWorkData(): Promise<{
  success: boolean;
  migratedCount: number;
  skippedCount: number;
  errors: string[];
}> {
  console.log('[Migration] Starting work data migration...');

  const errors: string[] = [];
  let migratedCount = 0;
  let skippedCount = 0;

  try {
    const workSnapshot = await db.collection('work').get();

    const batchSize = 500;
    let batch = db.batch();
    let batchCount = 0;

    for (const doc of workSnapshot.docs) {
      const work = doc.data() as any;

      // Skip if already has new fields
      if (work.serviceCategory !== undefined) {
        skippedCount++;
        continue;
      }

      try {
        // Determine category from work type
        let serviceCategory = 'standard';
        let serviceType = work.typeOfWork;

        // Map legacy work types to new service types
        if (work.typeOfWork === 'Moving help') {
          serviceType = 'Moving Help';
        }

        if (['Furniture Assembly', 'Handyman'].includes(work.typeOfWork)) {
          serviceCategory = 'skilled';
        }

        const updates: Partial<Work> = {
          serviceCategory: serviceCategory as any,
          serviceType: serviceType,
          requiresTools: false,
          toolsRequired: 'none',
          workerCount: 1,
        };

        batch.update(doc.ref, updates);
        batchCount++;
        migratedCount++;

        if (batchCount >= batchSize) {
          await batch.commit();
          batch = db.batch();
          batchCount = 0;
        }
      } catch (error: any) {
        errors.push(`Work ${doc.id}: ${error.message}`);
      }
    }

    if (batchCount > 0) {
      await batch.commit();
    }

    console.log(`[Migration] Work migration complete. Migrated: ${migratedCount}, Skipped: ${skippedCount}`);

    return {
      success: errors.length === 0,
      migratedCount,
      skippedCount,
      errors,
    };
  } catch (error: any) {
    console.error('[Migration] Fatal error during work migration:', error);
    return {
      success: false,
      migratedCount,
      skippedCount,
      errors: [...errors, `Fatal: ${error.message}`],
    };
  }
}

/**
 * Recalculates tier and badges for all workers
 * Use this after approving certifications or tool verifications
 */
export async function recalculateAllTiers(): Promise<{
  success: boolean;
  updatedCount: number;
  errors: string[];
}> {
  console.log('[Migration] Recalculating tiers for all workers...');

  const errors: string[] = [];
  let updatedCount = 0;

  try {
    const workersSnapshot = await db.collection('workers').get();

    const batchSize = 500;
    let batch = db.batch();
    let batchCount = 0;

    for (const doc of workersSnapshot.docs) {
      const worker = doc.data() as Worker;

      try {
        const newTier = calculateWorkerTier(worker);
        const newBadges = calculateWorkerBadges(worker);

        // Only update if something changed
        if (newTier !== worker.tier || JSON.stringify(newBadges) !== JSON.stringify(worker.badges)) {
          batch.update(doc.ref, {
            tier: newTier,
            badges: newBadges,
          });
          batchCount++;
          updatedCount++;
        }

        if (batchCount >= batchSize) {
          await batch.commit();
          batch = db.batch();
          batchCount = 0;
        }
      } catch (error: any) {
        errors.push(`Worker ${doc.id}: ${error.message}`);
      }
    }

    if (batchCount > 0) {
      await batch.commit();
    }

    console.log(`[Migration] Tier recalculation complete. Updated: ${updatedCount}`);

    return {
      success: errors.length === 0,
      updatedCount,
      errors,
    };
  } catch (error: any) {
    console.error('[Migration] Fatal error during tier recalculation:', error);
    return {
      success: false,
      updatedCount,
      errors: [...errors, `Fatal: ${error.message}`],
    };
  }
}

/**
 * Runs all migrations in sequence
 */
export async function runAllMigrations(): Promise<void> {
  console.log('[Migration] Starting full migration...\n');

  const workerResult = await migrateWorkerData();
  console.log('[Migration] Worker migration result:', workerResult);

  const workResult = await migrateWorkData();
  console.log('[Migration] Work migration result:', workResult);

  const tierResult = await recalculateAllTiers();
  console.log('[Migration] Tier recalculation result:', tierResult);

  console.log('\n[Migration] All migrations complete!');
}
