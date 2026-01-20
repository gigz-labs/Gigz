import { Worker } from '../types';

/**
 * Check if a worker is Gigz Ready certified
 * @param worker Worker profile
 * @returns true if certified, false otherwise
 */
export function isWorkerCertified(worker: Worker | null | undefined): boolean {
  if (!worker) return false;

  const gigzReady = worker.gigzReady;
  if (!gigzReady) return false;

  // Must have completed course and passed exam
  return gigzReady.courseCompleted && gigzReady.exam?.lastResult === 'passed';
}

/**
 * Get certification status message for display
 * @param worker Worker profile
 * @returns Status message
 */
export function getCertificationStatusMessage(worker: Worker | null | undefined): string {
  if (!worker) return 'Not certified';

  const gigzReady = worker.gigzReady;
  if (!gigzReady || !gigzReady.courseCompleted) {
    return 'Course not completed';
  }

  if (gigzReady.exam?.lastResult === 'passed') {
    return 'Certified';
  }

  if (gigzReady.exam?.lastResult === 'failed') {
    return 'Exam failed - try again';
  }

  return 'Exam not attempted';
}
