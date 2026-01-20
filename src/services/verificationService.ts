import { db, storage } from '../config/firebase';
import { updateWorker } from './database';
import { VerificationSubmission, VerificationType, ToolKitLevel, Worker } from '../types';
import { calculateWorkerTier, calculateWorkerBadges } from './tierCalculation';

// ═══════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════

const VERIFICATION_COLLECTION = 'verification_submissions';

// ═══════════════════════════════════════════════════════════════
// PHOTO/DOCUMENT UPLOAD
// ═══════════════════════════════════════════════════════════════

/**
 * Upload a verification photo to Firebase Storage
 * @param workerId Worker's ID
 * @param uri Local file URI
 * @param type Type of verification (tools, smartServe, forklift)
 * @returns Download URL of uploaded file
 */
export async function uploadVerificationPhoto(
  workerId: string,
  uri: string,
  type: VerificationType
): Promise<string> {
  try {
    console.log(`[Verification] Uploading ${type} photo for worker ${workerId}`);

    // Create a unique filename
    const timestamp = Date.now();
    const filename = `${type}_${timestamp}.jpg`;
    const storagePath = `verifications/${workerId}/${type}/${filename}`;

    // Get reference to storage location
    const storageRef = storage.ref(storagePath);

    // Fetch the image as blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Firebase Storage
    const snapshot = await storageRef.put(blob);
    console.log(`[Verification] Upload complete: ${snapshot.totalBytes} bytes`);

    // Get download URL
    const downloadUrl = await storageRef.getDownloadURL();
    console.log(`[Verification] Download URL obtained`);

    return downloadUrl;
  } catch (error: any) {
    console.error('[Verification] Upload error:', error);
    throw new Error(`Failed to upload photo: ${error.message}`);
  }
}

/**
 * Upload a document (PDF or image) for certification verification
 */
export async function uploadVerificationDocument(
  workerId: string,
  uri: string,
  type: VerificationType
): Promise<string> {
  try {
    console.log(`[Verification] Uploading ${type} document for worker ${workerId}`);

    const timestamp = Date.now();
    // Detect file extension from URI
    const extension = uri.split('.').pop()?.toLowerCase() || 'jpg';
    const filename = `${type}_${timestamp}.${extension}`;
    const storagePath = `verifications/${workerId}/${type}/${filename}`;

    const storageRef = storage.ref(storagePath);

    const response = await fetch(uri);
    const blob = await response.blob();

    const snapshot = await storageRef.put(blob);
    console.log(`[Verification] Document upload complete: ${snapshot.totalBytes} bytes`);

    const downloadUrl = await storageRef.getDownloadURL();
    return downloadUrl;
  } catch (error: any) {
    console.error('[Verification] Document upload error:', error);
    throw new Error(`Failed to upload document: ${error.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════
// TOOLS VERIFICATION
// ═══════════════════════════════════════════════════════════════

export interface ToolsVerificationInput {
  workerId: string;
  workerName: string;
  workerEmail: string;
  toolsList: string[];
  photoUri: string;
  qualifiesFor: ToolKitLevel;
}

/**
 * Submit tools for verification
 */
export async function submitToolsVerification(
  input: ToolsVerificationInput
): Promise<string> {
  const { workerId, workerName, workerEmail, toolsList, photoUri, qualifiesFor } = input;

  try {
    console.log(`[Verification] Submitting tools verification for ${workerId}`);

    // 1. Upload photo to Firebase Storage
    const photoUrl = await uploadVerificationPhoto(workerId, photoUri, 'tools');

    // 2. Create verification submission document
    const submissionRef = db.collection(VERIFICATION_COLLECTION).doc();
    const submission: VerificationSubmission = {
      id: submissionRef.id,
      workerId,
      workerName,
      workerEmail,
      type: 'tools',
      status: 'pending',
      submittedAt: Date.now(),
      toolsList,
      toolsPhotoUrls: [photoUrl],
      qualifiesFor,
    };

    await submissionRef.set(submission);
    console.log(`[Verification] Submission created: ${submissionRef.id}`);

    // 3. Update worker document
    await updateWorker(workerId, {
      tools: {
        hasBasicKit: false, // Will be set on approval
        hasHandyKit: false,
        verificationStatus: 'pending',
        verificationSubmittedAt: Date.now(),
        toolsList,
        toolsPhotoUrls: [photoUrl],
      },
    });

    console.log(`[Verification] Worker document updated`);
    return submissionRef.id;
  } catch (error: any) {
    console.error('[Verification] Tools submission error:', error);
    throw new Error(`Failed to submit tools verification: ${error.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════
// SMARTSERVE VERIFICATION
// ═══════════════════════════════════════════════════════════════

export interface CertificationVerificationInput {
  workerId: string;
  workerName: string;
  workerEmail: string;
  documentUri: string;
  expiryDate?: number;
}

/**
 * Submit SmartServe certification for verification
 */
export async function submitSmartServeVerification(
  input: CertificationVerificationInput
): Promise<string> {
  const { workerId, workerName, workerEmail, documentUri, expiryDate } = input;

  try {
    console.log(`[Verification] Submitting SmartServe verification for ${workerId}`);

    // 1. Upload document
    const documentUrl = await uploadVerificationDocument(workerId, documentUri, 'smartServe');

    // 2. Create submission
    const submissionRef = db.collection(VERIFICATION_COLLECTION).doc();
    const submission: VerificationSubmission = {
      id: submissionRef.id,
      workerId,
      workerName,
      workerEmail,
      type: 'smartServe',
      status: 'pending',
      submittedAt: Date.now(),
      documentUrl,
    };

    await submissionRef.set(submission);

    // 3. Update worker document (using Firestore dot notation for nested fields)
    await updateWorker(workerId, {
      'certifications.smartServe': {
        status: 'pending',
        submittedAt: Date.now(),
        documentUrl,
        expiryDate,
      },
    } as any);

    return submissionRef.id;
  } catch (error: any) {
    console.error('[Verification] SmartServe submission error:', error);
    throw new Error(`Failed to submit SmartServe verification: ${error.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════
// FORKLIFT VERIFICATION
// ═══════════════════════════════════════════════════════════════

/**
 * Submit Forklift certification for verification
 */
export async function submitForkliftVerification(
  input: CertificationVerificationInput
): Promise<string> {
  const { workerId, workerName, workerEmail, documentUri, expiryDate } = input;

  try {
    console.log(`[Verification] Submitting Forklift verification for ${workerId}`);

    // 1. Upload document
    const documentUrl = await uploadVerificationDocument(workerId, documentUri, 'forklift');

    // 2. Create submission
    const submissionRef = db.collection(VERIFICATION_COLLECTION).doc();
    const submission: VerificationSubmission = {
      id: submissionRef.id,
      workerId,
      workerName,
      workerEmail,
      type: 'forklift',
      status: 'pending',
      submittedAt: Date.now(),
      documentUrl,
    };

    await submissionRef.set(submission);

    // 3. Update worker document (using Firestore dot notation for nested fields)
    await updateWorker(workerId, {
      'certifications.forklift': {
        status: 'pending',
        submittedAt: Date.now(),
        documentUrl,
        expiryDate,
      },
    } as any);

    return submissionRef.id;
  } catch (error: any) {
    console.error('[Verification] Forklift submission error:', error);
    throw new Error(`Failed to submit Forklift verification: ${error.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════
// ADMIN FUNCTIONS (for Firebase Console or Admin Dashboard)
// ═══════════════════════════════════════════════════════════════

/**
 * Approve a verification submission
 * Called by admin after reviewing
 */
export async function approveVerification(submissionId: string): Promise<void> {
  try {
    const submissionDoc = await db.collection(VERIFICATION_COLLECTION).doc(submissionId).get();

    if (!submissionDoc.exists) {
      throw new Error('Submission not found');
    }

    const submission = submissionDoc.data() as VerificationSubmission;

    // Update submission status
    await db.collection(VERIFICATION_COLLECTION).doc(submissionId).update({
      status: 'approved',
      reviewedAt: Date.now(),
    });

    // Update worker based on verification type
    if (submission.type === 'tools') {
      const isHandy = submission.qualifiesFor === 'handy';
      const isBasic = submission.qualifiesFor === 'basic' || isHandy;

      await updateWorker(submission.workerId, {
        'tools.verificationStatus': 'approved',
        'tools.verificationReviewedAt': Date.now(),
        'tools.hasBasicKit': isBasic,
        'tools.hasHandyKit': isHandy,
      } as any);
    } else if (submission.type === 'smartServe') {
      await updateWorker(submission.workerId, {
        'certifications.smartServe.status': 'approved',
        'certifications.smartServe.reviewedAt': Date.now(),
      } as any);
    } else if (submission.type === 'forklift') {
      await updateWorker(submission.workerId, {
        'certifications.forklift.status': 'approved',
        'certifications.forklift.reviewedAt': Date.now(),
      } as any);
    }

    // Recalculate worker's tier and badges
    await recalculateWorkerTierAndBadges(submission.workerId);

    console.log(`[Verification] Approved submission ${submissionId}`);
  } catch (error: any) {
    console.error('[Verification] Approval error:', error);
    throw error;
  }
}

/**
 * Reject a verification submission
 */
export async function rejectVerification(
  submissionId: string,
  reason: string
): Promise<void> {
  try {
    const submissionDoc = await db.collection(VERIFICATION_COLLECTION).doc(submissionId).get();

    if (!submissionDoc.exists) {
      throw new Error('Submission not found');
    }

    const submission = submissionDoc.data() as VerificationSubmission;

    // Update submission status
    await db.collection(VERIFICATION_COLLECTION).doc(submissionId).update({
      status: 'rejected',
      reviewedAt: Date.now(),
      rejectionReason: reason,
    });

    // Update worker document based on type (using Firestore dot notation for nested fields)
    if (submission.type === 'tools') {
      await updateWorker(submission.workerId, {
        'tools.verificationStatus': 'rejected',
        'tools.verificationReviewedAt': Date.now(),
        'tools.rejectionReason': reason,
      } as any);
    } else if (submission.type === 'smartServe') {
      await updateWorker(submission.workerId, {
        'certifications.smartServe.status': 'rejected',
        'certifications.smartServe.reviewedAt': Date.now(),
        'certifications.smartServe.rejectionReason': reason,
      } as any);
    } else if (submission.type === 'forklift') {
      await updateWorker(submission.workerId, {
        'certifications.forklift.status': 'rejected',
        'certifications.forklift.reviewedAt': Date.now(),
        'certifications.forklift.rejectionReason': reason,
      } as any);
    }

    console.log(`[Verification] Rejected submission ${submissionId}: ${reason}`);
  } catch (error: any) {
    console.error('[Verification] Rejection error:', error);
    throw error;
  }
}

/**
 * Recalculate worker's tier and badges after verification change
 */
async function recalculateWorkerTierAndBadges(workerId: string): Promise<void> {
  const workerDoc = await db.collection('workers').doc(workerId).get();

  if (!workerDoc.exists) {
    throw new Error('Worker not found');
  }

  const worker = workerDoc.data() as Worker;
  const tier = calculateWorkerTier(worker);
  const badges = calculateWorkerBadges(worker);

  await updateWorker(workerId, { tier, badges });
  console.log(`[Verification] Recalculated tier for ${workerId}: Tier ${tier}`);
}

// ═══════════════════════════════════════════════════════════════
// QUERY FUNCTIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Get worker's verification submissions
 */
export async function getWorkerSubmissions(
  workerId: string
): Promise<VerificationSubmission[]> {
  const snapshot = await db.collection(VERIFICATION_COLLECTION)
    .where('workerId', '==', workerId)
    .orderBy('submittedAt', 'desc')
    .get();

  return snapshot.docs.map(doc => doc.data() as VerificationSubmission);
}

/**
 * Get pending submissions (for admin review)
 */
export async function getPendingSubmissions(): Promise<VerificationSubmission[]> {
  const snapshot = await db.collection(VERIFICATION_COLLECTION)
    .where('status', '==', 'pending')
    .orderBy('submittedAt', 'asc')
    .get();

  return snapshot.docs.map(doc => doc.data() as VerificationSubmission);
}

/**
 * Check if worker has a pending submission of a type
 */
export async function hasPendingSubmission(
  workerId: string,
  type: VerificationType
): Promise<boolean> {
  const snapshot = await db.collection(VERIFICATION_COLLECTION)
    .where('workerId', '==', workerId)
    .where('type', '==', type)
    .where('status', '==', 'pending')
    .limit(1)
    .get();

  return !snapshot.empty;
}
