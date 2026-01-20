import { db } from '../config/firebase';
import {
  Worker,
  Customer,
  Work,
  Location,
  WorkType,
  SupportCase,
  ServiceType,
  ServiceCategory,
  AVAILABLE_SERVICES,
} from '../types';

// Export db for direct queries
export { db };

// Collections
const WORKERS_COLLECTION = 'workers';
const CUSTOMERS_COLLECTION = 'customers';
const WORK_COLLECTION = 'work';
const SUPPORT_CASES_COLLECTION = 'support_cases';

// Worker operations
export async function createWorker(worker: Worker): Promise<string> {
  const docRef = db.collection(WORKERS_COLLECTION).doc(worker.id);
  await docRef.set(worker);
  return worker.id;
}

export async function getWorker(id: string): Promise<Worker | null> {
  const docSnap = await db.collection(WORKERS_COLLECTION).doc(id).get();
  return docSnap.exists ? (docSnap.data() as Worker) : null;
}

export async function updateWorker(id: string, data: Partial<Worker>): Promise<void> {
  await db.collection(WORKERS_COLLECTION).doc(id).update(data);
}

export async function getAvailableWorkersByType(workType: WorkType): Promise<Worker[]> {
  try {
    console.log('Querying workers for type:', workType);
    const querySnapshot = await db.collection(WORKERS_COLLECTION)
      .where('available', '==', true)
      .where('workType', 'array-contains', workType)
      .get();
    console.log('Found workers:', querySnapshot.size);
    return querySnapshot.docs.map((doc) => doc.data() as Worker);
  } catch (error) {
    console.error('Error fetching workers:', error);
    throw error;
  }
}

/**
 * Get available workers by service type using new service categories
 * Falls back to legacy workType matching for backward compatibility
 */
export async function getAvailableWorkersByServiceType(
  serviceType: ServiceType,
  serviceCategory: ServiceCategory
): Promise<Worker[]> {
  try {
    console.log(`[Database] Querying workers for service: ${serviceType} (${serviceCategory})`);

    // Get all available workers first, then filter
    // Firebase doesn't support complex array queries, so we fetch and filter client-side
    const querySnapshot = await db.collection(WORKERS_COLLECTION)
      .where('available', '==', true)
      .get();

    const allAvailableWorkers = querySnapshot.docs.map((doc) => doc.data() as Worker);
    console.log(`[Database] Found ${allAvailableWorkers.length} available workers total`);

    // Filter workers who offer this service
    const matchingWorkers = allAvailableWorkers.filter(worker => {
      // Check new service categories structure first
      if (worker.serviceCategories) {
        switch (serviceCategory) {
          case 'standard':
            if (worker.serviceCategories.standardLabour?.includes(serviceType as any)) {
              return true;
            }
            break;
          case 'skilled':
            if (worker.serviceCategories.skilledLabour?.includes(serviceType as any)) {
              return true;
            }
            break;
          case 'hospitality':
            if (worker.serviceCategories.hospitality?.includes(serviceType as any)) {
              return true;
            }
            break;
          case 'quickGigz':
            if (worker.serviceCategories.quickGigz?.includes(serviceType as any)) {
              return true;
            }
            break;
        }
      }

      // Fallback to legacy workType for backward compatibility
      if (worker.workType && worker.workType.length > 0) {
        const serviceDefinition = AVAILABLE_SERVICES.find(s => s.name === serviceType);
        if (serviceDefinition && worker.workType.includes(serviceDefinition.workType)) {
          return true;
        }
      }

      return false;
    });

    console.log(`[Database] ${matchingWorkers.length} workers match service ${serviceType}`);
    return matchingWorkers;
  } catch (error) {
    console.error('[Database] Error fetching workers by service type:', error);
    throw error;
  }
}

// Customer operations
export async function createCustomer(customer: Customer): Promise<string> {
  const docRef = db.collection(CUSTOMERS_COLLECTION).doc(customer.id);
  await docRef.set(customer);
  return customer.id;
}

export async function getCustomer(id: string): Promise<Customer | null> {
  const docSnap = await db.collection(CUSTOMERS_COLLECTION).doc(id).get();
  return docSnap.exists ? (docSnap.data() as Customer) : null;
}

export async function updateCustomer(id: string, data: Partial<Customer>): Promise<void> {
  await db.collection(CUSTOMERS_COLLECTION).doc(id).update(data);
}

// Work operations
export async function createWork(work: Omit<Work, 'id'>): Promise<string> {
  const docRef = db.collection(WORK_COLLECTION).doc();
  await docRef.set({ ...work, id: docRef.id });
  return docRef.id;
}

export async function getWork(id: string): Promise<Work | null> {
  const docSnap = await db.collection(WORK_COLLECTION).doc(id).get();
  return docSnap.exists ? (docSnap.data() as Work) : null;
}

export async function updateWork(id: string, data: Partial<Work>): Promise<void> {
  await db.collection(WORK_COLLECTION).doc(id).update(data);
}

export function subscribeToWork(workId: string, callback: (work: Work | null) => void): () => void {
  return db.collection(WORK_COLLECTION).doc(workId).onSnapshot((doc) => {
    callback(doc.exists ? (doc.data() as Work) : null);
  });
}

export function subscribeToWorkerJobs(
  workerId: string,
  callback: (jobs: Work[]) => void
): () => void {
  return db.collection(WORK_COLLECTION)
    .where('workerId', '==', workerId)
    .where('status', 'in', ['pending_worker_response', 'en_route', 'arrived', 'in_progress'])
    .onSnapshot((querySnapshot) => {
      const jobs = querySnapshot.docs.map((doc) => doc.data() as Work);
      callback(jobs);
    });
}

export function subscribeToCustomerJobs(
  customerId: string,
  callback: (jobs: Work[]) => void
): () => void {
  return db.collection(WORK_COLLECTION)
    .where('customerId', '==', customerId)
    .onSnapshot((querySnapshot) => {
      const jobs = querySnapshot.docs.map((doc) => doc.data() as Work);
      callback(jobs);
    });
}

export function subscribeToWorker(
  workerId: string,
  callback: (worker: Worker | null) => void
): () => void {
  return db.collection(WORKERS_COLLECTION).doc(workerId).onSnapshot((doc) => {
    callback(doc.exists ? (doc.data() as Worker) : null);
  });
}

export function subscribeToCustomer(
  customerId: string,
  callback: (customer: Customer | null) => void
): () => void {
  return db.collection(CUSTOMERS_COLLECTION).doc(customerId).onSnapshot((doc) => {
    callback(doc.exists ? (doc.data() as Customer) : null);
  });
}

export async function getLastCompletedJobForCustomer(customerId: string): Promise<Work | null> {
  try {
    const querySnapshot = await db.collection(WORK_COLLECTION)
      .where('customerId', '==', customerId)
      .where('status', '==', 'completed')
      .orderBy('completedAt', 'desc')
      .limit(1)
      .get();

    if (querySnapshot.empty) {
      return null;
    }

    return querySnapshot.docs[0].data() as Work;
  } catch (error) {
    console.error('Error fetching last completed job:', error);
    return null;
  }
}

export async function createSupportCase(caseData: Omit<SupportCase, 'id'>): Promise<string> {
  const docRef = db.collection(SUPPORT_CASES_COLLECTION).doc();
  await docRef.set({ ...caseData, id: docRef.id });
  return docRef.id;
}

export async function updateWorkerRating(workerId: string, newRating: number): Promise<void> {
  const worker = await getWorker(workerId);
  if (!worker) {
    throw new Error('Worker not found');
  }

  const currentRating = worker.rating || 0;
  const currentTotal = worker.totalRatings || 0;

  // Calculate new average: ((old_avg * old_count) + new_rating) / (old_count + 1)
  const totalScore = currentRating * currentTotal;
  const newTotalScore = totalScore + newRating;
  const newTotalRatings = currentTotal + 1;
  const newAvgRating = newTotalScore / newTotalRatings;

  await updateWorker(workerId, {
    rating: Math.round(newAvgRating * 10) / 10, // Round to 1 decimal place
    totalRatings: newTotalRatings,
  });
}

export async function updateWorkerEarnings(workerId: string, amount: number): Promise<void> {
  const worker = await getWorker(workerId);
  if (!worker) {
    throw new Error('Worker not found');
  }

  const oldTotalEarnings = worker.totalEarnings || 0;
  const newTotalEarnings = oldTotalEarnings + amount;

  console.log('[Database] Updating worker total earnings:', {
    workerId,
    amount,
    oldTotalEarnings,
    newTotalEarnings,
    note: 'dailyEarnings is now calculated on-the-fly from completed jobs',
  });

  await updateWorker(workerId, {
    totalEarnings: newTotalEarnings,
  });
}
