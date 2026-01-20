# TheBigOne - Part 3: GigzLabs Verification Cards

## EXECUTION INSTRUCTIONS
This part covers the new verification cards in GigzLabs for tools, SmartServe, and Forklift certification.

---

## 1. UPDATED GIGZLABS WORKER SCREEN

### File: `src/screens/worker/WorkerGigzLabsScreen.tsx` (Modify)

### New Cards to Add:
1. **GigzReady** (existing - keep as is)
2. **HandyGigz** (existing - keep as is)
3. **BarReady** (NEW - for bartenders)
4. **Tools Verification** (NEW)
5. **SmartServe Verification** (NEW - if hospitality selected)
6. **Forklift Verification** (NEW - if forklift selected)

### Card Display Logic:
```typescript
// Show cards based on worker's selected services
const showBarReady = worker.serviceCategories.hospitality.includes('Bartender');
const showSmartServe = worker.serviceCategories.hospitality.length > 0;
const showForklift = worker.serviceCategories.skilledLabour.includes('Forklift Driver');
const showToolsVerification = true; // Always show - anyone can verify tools
```

### Card Status Types:
```typescript
type CardStatus =
  | 'not_started'      // Gray, "Start" button
  | 'in_progress'      // Yellow, "Continue" button
  | 'submitted'        // Blue, "Awaiting Review..."
  | 'approved'         // Green, checkmark
  | 'rejected'         // Red, "Rejected - Resubmit"
  | 'locked';          // Gray, locked icon (prerequisites not met)
```

---

## 2. TOOLS VERIFICATION CARD

### File: `src/components/GigzLabsCards/ToolsVerificationCard.tsx` (New)

### Card UI:
```
┌─────────────────────────────────────┐
│ 🔧 Tools Verification               │
│                                     │
│ Status: [Not Verified]              │
│                                     │
│ Verify your tools to earn +$2/hr   │
│ on jobs requiring tools.            │
│                                     │
│        [ Start Verification ]       │
└─────────────────────────────────────┘
```

### Status Variations:
```
// Not Started
Status: Not Verified
[Start Verification]

// Submitted
Status: Submitted, awaiting review...
[View Submission]

// Approved
Status: ✅ Approved - Basic GigzKit
[View Details]

// Rejected
Status: ❌ Rejected
Reason: "Tools not clearly visible in photo"
[Resubmit]
```

---

## 3. TOOLS VERIFICATION FLOW

### File: `src/screens/worker/ToolsVerificationScreen.tsx` (New)

### Flow:
```
Step 1: Tool Checklist → Step 2: Results → Step 3: Photo Upload → Step 4: Submitted
```

### Step 1: Tool Checklist

```
┌─────────────────────────────────────┐
│       Tools Verification            │
│                                     │
│  Select the tools you have:         │
│                                     │
│  ☐ Drill/Driver + Battery + Charger │
│  ☐ Essential Bits (Philips,         │
│    Robertson, Flathead, T10-T25,    │
│    Hex bits)                        │
│  ☐ Allen Keys (Assorted)            │
│  ☐ Pliers/Channel Locks             │
│  ☐ Hammer                           │
│  ──────────────────────────────     │
│  ☐ Measuring Tape                   │
│  ☐ Leveler                          │
│  ☐ Voltage Tester                   │
│  ☐ Stud Finder                      │
│                                     │
│           [ Continue ]              │
└─────────────────────────────────────┘
```

### Tool Qualification Algorithm:
```typescript
function calculateToolQualification(selectedTools: string[]): ToolKitLevel {
  const basicRequired = [
    'Drill/Driver + Battery + Charger',
    'Essential Bits',
    'Allen Keys (Assorted)',
    'Pliers/Channel Locks',
    'Hammer',
  ];

  const handyAdditional = [
    'Measuring Tape',
    'Leveler',
    'Voltage Tester',
    'Stud Finder',
  ];

  const hasAllBasic = basicRequired.every(tool =>
    selectedTools.some(s => s.includes(tool) || tool.includes(s))
  );

  if (!hasAllBasic) {
    return 'none';
  }

  const hasAllHandy = handyAdditional.every(tool =>
    selectedTools.includes(tool)
  );

  return hasAllHandy ? 'handy' : 'basic';
}
```

### Step 2: Results Screen

```
┌─────────────────────────────────────┐
│       Your Results                  │
│                                     │
│  Based on your tools, you qualify   │
│  for:                               │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ ✅ BASIC GIGZKIT             │   │
│  │                              │   │
│  │ You can work:                │   │
│  │ • Standard jobs + tools      │   │
│  │ • Furniture Assembly + tools │   │
│  │                              │   │
│  │ Earn: +$2/hr on tool jobs    │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ ❌ HANDY GIGZKIT             │   │
│  │                              │   │
│  │ Missing:                     │   │
│  │ • Voltage Tester             │   │
│  │ • Stud Finder                │   │
│  └─────────────────────────────┘   │
│                                     │
│     [ Continue to Photo Upload ]    │
└─────────────────────────────────────┘
```

### Step 3: Photo Upload

```
┌─────────────────────────────────────┐
│       Photo Verification            │
│                                     │
│  Take a photo of your tools laid    │
│  out clearly so we can verify.      │
│                                     │
│  ┌─────────────────────────────┐   │
│  │                              │   │
│  │      [Photo Preview]         │   │
│  │                              │   │
│  └─────────────────────────────┘   │
│                                     │
│  📸 Requirements:                   │
│  • All tools visible in one shot    │
│  • Good lighting                    │
│  • Tools laid out neatly            │
│  • High quality photo               │
│                                     │
│    [ View Example Photo ]           │
│                                     │
│    [ 📷 Take Photo ]                │
│                                     │
│  ⚠️ You must take a new photo.      │
│  Camera roll not allowed.           │
│                                     │
│         [ Submit for Review ]       │
└─────────────────────────────────────┘
```

### Example Photo:
- Use image at: `C:\GIGZii\assets\Images\toolExamplePhoto.jpeg`
- Modal showing the example with tips

### Photo Requirements:
```typescript
// Use ImagePicker with camera only (no library)
const result = await ImagePicker.launchCameraAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  quality: 0.8,
});
// DO NOT allow launchImageLibraryAsync
```

### On Submit:
```typescript
async function submitToolsVerification(
  workerId: string,
  toolsList: string[],
  photoUri: string,
  qualifiesFor: ToolKitLevel
) {
  // 1. Upload photo to Firebase Storage
  const photoUrl = await uploadVerificationPhoto(workerId, photoUri, 'tools');

  // 2. Create verification submission
  await db.collection('verification_submissions').add({
    workerId,
    workerName: worker.name,
    workerEmail: worker.email,
    type: 'tools',
    status: 'pending',
    submittedAt: Date.now(),
    toolsList,
    toolsPhotoUrls: [photoUrl],
    qualifiesFor,
  });

  // 3. Update worker document
  await updateWorker(workerId, {
    'tools.verificationStatus': 'pending',
    'tools.verificationSubmittedAt': Date.now(),
    'tools.toolsList': toolsList,
    'tools.toolsPhotoUrls': [photoUrl],
  });
}
```

---

## 4. SMARTSERVE VERIFICATION CARD

### File: `src/components/GigzLabsCards/SmartServeCard.tsx` (New)

### Card UI (when hospitality selected):
```
┌─────────────────────────────────────┐
│ 🍸 SmartServe Verification          │
│                                     │
│ Status: [Required for Hospitality]  │
│                                     │
│ Upload proof of your SmartServe     │
│ license to work Hospitality jobs.   │
│                                     │
│        [ Upload SmartServe ]        │
└─────────────────────────────────────┘
```

---

## 5. SMARTSERVE VERIFICATION FLOW

### File: `src/screens/worker/SmartServeVerificationScreen.tsx` (New)

### UI Layout:
```
┌─────────────────────────────────────┐
│      SmartServe Verification        │
│                                     │
│  Upload your SmartServe license to  │
│  work Hospitality jobs on Gigz.     │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ REQUIREMENTS                 │   │
│  │                              │   │
│  │ • Valid, non-expired license │   │
│  │ • Name must match profile    │   │
│  │ • Clearly readable photo     │   │
│  │                              │   │
│  │ ⚠️ We verify with the        │   │
│  │ Alcohol & Gaming Commission  │   │
│  └─────────────────────────────┘   │
│                                     │
│  Don't have SmartServe?             │
│  [ Get yours at smartserve.ca → ]   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │                              │   │
│  │      [Document Preview]      │   │
│  │                              │   │
│  └─────────────────────────────┘   │
│                                     │
│  [ 📷 Take Photo ]                  │
│  [ 📁 Upload from Files ]           │
│  [ 🖼️ Choose from Gallery ]         │
│                                     │
│         [ Submit for Review ]       │
└─────────────────────────────────────┘
```

### Allow Multiple Upload Methods:
```typescript
// SmartServe allows camera, files, or gallery
const options = [
  { label: 'Take Photo', action: () => pickImage('camera') },
  { label: 'Upload from Files', action: () => pickDocument() },
  { label: 'Choose from Gallery', action: () => pickImage('library') },
];
```

### On Submit:
```typescript
async function submitSmartServeVerification(
  workerId: string,
  documentUri: string
) {
  const documentUrl = await uploadVerificationDocument(
    workerId,
    documentUri,
    'smartserve'
  );

  await db.collection('verification_submissions').add({
    workerId,
    workerName: worker.name,
    workerEmail: worker.email,
    type: 'smartServe',
    status: 'pending',
    submittedAt: Date.now(),
    documentUrl,
  });

  await updateWorker(workerId, {
    'certifications.smartServe.status': 'pending',
    'certifications.smartServe.submittedAt': Date.now(),
    'certifications.smartServe.documentUrl': documentUrl,
  });
}
```

---

## 6. FORKLIFT VERIFICATION CARD & FLOW

### File: `src/components/GigzLabsCards/ForkliftCard.tsx` (New)
### File: `src/screens/worker/ForkliftVerificationScreen.tsx` (New)

### Same pattern as SmartServe:
- Show only if Forklift Driver selected
- Upload proof of certification
- Allow camera, files, or gallery
- Submit for review

### Info Text:
```
"Upload your forklift certification to work Forklift Driver jobs.

Requirements:
• Valid, non-expired certification
• Name must match your profile
• Certification from accredited provider

Don't have forklift certification?
Get certified at: [local provider links]"
```

---

## 7. BARREADY CERTIFICATION (NEW COURSE)

### File: `src/features/barReady/` (New directory)

### Structure (similar to GigzReady):
```
src/features/barReady/
├── index.ts
├── types.ts
├── content.ts           # Course content
├── BarReadyFlow.tsx     # Main flow controller
└── components/
    ├── BarExamFlow.tsx  # Exam component
    └── ... (reuse GigzReady components where possible)
```

### Course Content Topics:
1. **Mixology Basics**
   - Common cocktails and recipes
   - Measurement standards
   - Glassware types

2. **Bar Setup & Equipment**
   - Essential bar tools
   - Station organization
   - Inventory basics

3. **Customer Service**
   - Professional demeanor
   - Handling difficult situations
   - Upselling techniques

4. **Responsible Service**
   - Signs of intoxication
   - When to refuse service
   - Legal responsibilities

5. **Safety & Hygiene**
   - Food safety basics
   - Proper handling
   - Cleaning procedures

### Exam:
- 15 questions
- 80% pass rate required
- Topics from course content

### Card in GigzLabs:
```
┌─────────────────────────────────────┐
│ 🍹 BarReady Certification           │
│                                     │
│ Status: [Not Started]               │
│                                     │
│ Complete the BarReady course and    │
│ exam to work as a Bartender.        │
│                                     │
│ Prerequisites:                      │
│ ✅ SmartServe Verified              │
│                                     │
│        [ Start BarReady ]           │
└─────────────────────────────────────┘
```

### Lock Condition:
- BarReady is locked until SmartServe is approved
- Show "Requires SmartServe verification" if locked

---

## 8. ADMIN REVIEW SYSTEM

### Firebase Console Approach:
For MVP, use Firebase Console to review submissions directly in the `verification_submissions` collection.

### Future Enhancement - Admin Dashboard:
Create a simple web dashboard or use Firebase Extensions for:
1. View pending submissions
2. See worker details and photos
3. Approve/Reject with one click
4. Add rejection reason

### Approval Process:
```typescript
// When admin approves (run from console or admin tool)
async function approveVerification(submissionId: string) {
  const submission = await db.collection('verification_submissions').doc(submissionId).get();
  const data = submission.data();

  await db.collection('verification_submissions').doc(submissionId).update({
    status: 'approved',
    reviewedAt: Date.now(),
  });

  // Update worker based on type
  if (data.type === 'tools') {
    await updateWorker(data.workerId, {
      'tools.verificationStatus': 'approved',
      'tools.verificationReviewedAt': Date.now(),
      'tools.hasBasicKit': data.qualifiesFor === 'basic' || data.qualifiesFor === 'handy',
      'tools.hasHandyKit': data.qualifiesFor === 'handy',
    });
  } else if (data.type === 'smartServe') {
    await updateWorker(data.workerId, {
      'certifications.smartServe.status': 'approved',
      'certifications.smartServe.reviewedAt': Date.now(),
    });
  } else if (data.type === 'forklift') {
    await updateWorker(data.workerId, {
      'certifications.forklift.status': 'approved',
      'certifications.forklift.reviewedAt': Date.now(),
    });
  }

  // Recalculate tier and badges
  await recalculateWorkerTier(data.workerId);
}

async function rejectVerification(submissionId: string, reason: string) {
  const submission = await db.collection('verification_submissions').doc(submissionId).get();
  const data = submission.data();

  await db.collection('verification_submissions').doc(submissionId).update({
    status: 'rejected',
    reviewedAt: Date.now(),
    rejectionReason: reason,
  });

  // Update worker status
  const updatePath = data.type === 'tools'
    ? 'tools.verificationStatus'
    : `certifications.${data.type}.status`;

  await updateWorker(data.workerId, {
    [updatePath]: 'rejected',
    [`${updatePath.replace('.status', '.rejectionReason')}`]: reason,
  });
}
```

---

## 9. TIER CALCULATION SERVICE

### File: `src/services/tierCalculation.ts` (New)

```typescript
import { Worker, WorkerTier } from '../types';

export function calculateWorkerTier(worker: Worker): WorkerTier {
  const hasGigzReady = worker.gigzReady?.exam?.lastResult === 'passed';
  const hasBasicTools = worker.tools?.hasBasicKit;
  const hasHandyTools = worker.tools?.hasHandyKit;
  const hasSkilledLabour = worker.gigzReady?.courseCompleted || // Placeholder
    worker.serviceCategories?.skilledLabour?.length > 0;
  const hasCertificate =
    worker.certifications?.smartServe?.status === 'approved' ||
    worker.certifications?.forklift?.status === 'approved';

  if (!hasGigzReady) return 0; // Can't work at all

  // Check for certificates
  if (hasCertificate) {
    if (hasSkilledLabour && hasHandyTools) return 10;
    if (hasSkilledLabour && hasBasicTools) return 9;
    if (hasSkilledLabour) return 8;
    if (hasBasicTools) return 7;
    return 6;
  }

  // No certificates
  if (hasSkilledLabour && hasHandyTools) return 5;
  if (hasSkilledLabour && hasBasicTools) return 4;
  if (hasSkilledLabour) return 3;
  if (hasBasicTools) return 2;
  return 1;
}

export function calculateWorkerBadges(worker: Worker): string[] {
  const badges: string[] = [];

  if (worker.gigzReady?.exam?.lastResult === 'passed') {
    badges.push('gigzReady');
  }
  if (worker.tools?.hasBasicKit) {
    badges.push('basicTools');
  }
  if (worker.tools?.hasHandyKit) {
    badges.push('handyTools');
  }
  if (worker.certifications?.smartServe?.status === 'approved') {
    badges.push('smartServe');
  }
  if (worker.certifications?.forklift?.status === 'approved') {
    badges.push('forklift');
  }
  if (worker.certifications?.barReady?.examPassed) {
    badges.push('barReady');
  }
  if (worker.handyGigz?.exam?.lastResult === 'passed') {
    badges.push('handyGigz');
  }

  return badges;
}

export async function recalculateWorkerTier(workerId: string) {
  const workerDoc = await db.collection('workers').doc(workerId).get();
  const worker = workerDoc.data() as Worker;

  const tier = calculateWorkerTier(worker);
  const badges = calculateWorkerBadges(worker);

  await updateWorker(workerId, { tier, badges });
}
```

---

## 10. IMPLEMENTATION CHECKLIST

- [ ] Create ToolsVerificationCard.tsx
- [ ] Create ToolsVerificationScreen.tsx
- [ ] Create SmartServeCard.tsx
- [ ] Create SmartServeVerificationScreen.tsx
- [ ] Create ForkliftCard.tsx
- [ ] Create ForkliftVerificationScreen.tsx
- [ ] Create BarReady course (barReady/ feature)
- [ ] Create tierCalculation.ts service
- [ ] Create verificationService.ts
- [ ] Update WorkerGigzLabsScreen.tsx with new cards
- [ ] Update Firestore rules for verification_submissions
- [ ] Add toolExamplePhoto.jpeg to assets
- [ ] Test full verification flows
- [ ] Test tier calculation
- [ ] Test badge assignment

---

## NEXT: Proceed to TheBigOne_Part4_CustomerBooking.md
