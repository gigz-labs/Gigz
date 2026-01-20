# TheBigOne - Part 1: Overview & Data Model Changes

## EXECUTION INSTRUCTIONS
When told "Read TheBigOne and execute it", start with this file, then proceed to Parts 2-5 in order.

---

## 1. EXECUTIVE SUMMARY

This is a comprehensive update to GIGZii that implements:
1. **10-Tier Worker Classification System** - Based on skills, tools, and certifications
2. **Expanded Service Categories** - New service types with proper categorization
3. **Tool Verification System** - Basic GigzKit and Handy GigzKit verification
4. **Certification Verification** - SmartServe, Forklift, Bartending badges
5. **New Pricing Structure** - $20-25/hr base rates with +$2/hr for tools
6. **Multi-Screen Worker Signup** - Progressive onboarding flow
7. **Enhanced Customer Booking** - Tool requirements, worker count selection
8. **Admin Review System** - Firebase-based verification approval workflow

---

## 2. THE 10-TIER SYSTEM (Backend Logic Only)

```typescript
// TIER DEFINITIONS - For matching algorithm, NOT displayed to users
export type WorkerTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Tier 1: GigzReady certified, Standard General Labour only
// Tier 2: Tier 1 + Basic Tools (BasicGigzKit)
// Tier 3: Tier 1 + Skilled General Labour (passed HandyGigz exam)
// Tier 4: Tier 3 + Basic Tools
// Tier 5: Tier 4 + Handy Tools (HandyGigzKit)
// Tier 6: Has external certificate (SmartServe, Forklift, etc.)
// Tier 7: Tier 2 + Tier 6 (Basic tools + Certificate)
// Tier 8: Tier 3 + Tier 6 (Skilled + Certificate)
// Tier 9: Tier 4 + Tier 6 (Skilled + Basic tools + Certificate)
// Tier 10: Tier 5 + Tier 6 (Skilled + Handy tools + Certificate)
```

---

## 3. NEW SERVICE CATEGORIES

### 3.1 Standard General Labour (Tier 1+)
- Moving Help
- Landscaping
- Packing
- General Labour

### 3.2 Skilled General Labour (Tier 3+)
- Furniture Assembly
- Handyman
- Forklift Driver (requires Forklift Certification)

### 3.3 Hospitality (Requires SmartServe)
- Waitstaff
- Bartender (requires BarReady exam + SmartServe)

### 3.4 Quick Gigz (Tier 1+)
- Dog Walker
- Snow Shoveller
- Lawn Mower

---

## 4. UPDATED PRICING STRUCTURE

```typescript
export const SERVICE_PRICING = {
  // Standard General Labour
  STANDARD_NO_TOOLS: 20,      // $20/hr
  STANDARD_BASIC_TOOLS: 22,   // $22/hr (+$2 for tools)

  // Skilled General Labour
  SKILLED_NO_TOOLS: 22,       // $22/hr
  SKILLED_BASIC_TOOLS: 24,    // $24/hr
  SKILLED_HANDY_TOOLS: 25,    // $25/hr

  // Forklift Driver (Special skilled)
  FORKLIFT: 25,               // $25/hr

  // Hospitality
  WAITSTAFF: 21,              // $21/hr
  BARTENDER: 24,              // $24/hr

  // Quick Gigz
  QUICK_GIGZ: 20,             // $20/hr (1.5hr minimum)
};

export const OVERTIME_MULTIPLIER = 1.5; // After 8 hours
export const QUICK_GIGZ_MIN_HOURS = 1.5;
export const STANDARD_MIN_HOURS = 2;
```

---

## 5. DATABASE SCHEMA CHANGES

### 5.1 Workers Collection - New Fields

```typescript
interface Worker {
  // EXISTING FIELDS (keep all current fields)
  id: string;
  name: string;
  email: string;
  // ... existing fields ...

  // NEW FIELDS TO ADD
  middleName?: string;

  // Onboarding Status
  onboardingComplete: boolean;
  onboardingStep: 'basic_info' | 'services' | 'tools' | 'complete';

  // Service Categories (replaces workType)
  serviceCategories: {
    standardLabour: string[];    // ['Moving Help', 'Landscaping', 'Packing', 'General Labour']
    skilledLabour: string[];     // ['Furniture Assembly', 'Handyman', 'Forklift Driver']
    hospitality: string[];       // ['Waitstaff', 'Bartender']
    quickGigz: string[];         // ['Dog Walker', 'Snow Shoveller', 'Lawn Mower']
  };

  // Tool Status
  tools: {
    hasBasicKit: boolean;
    hasHandyKit: boolean;
    verificationStatus: 'none' | 'pending' | 'approved' | 'rejected';
    verificationSubmittedAt?: number;
    verificationReviewedAt?: number;
    rejectionReason?: string;
    toolsList?: string[];        // List of tools they claimed to have
    toolsPhotoUrls?: string[];   // Photos of their tools
  };

  // Certifications
  certifications: {
    smartServe: {
      status: 'none' | 'pending' | 'approved' | 'rejected';
      submittedAt?: number;
      reviewedAt?: number;
      rejectionReason?: string;
      documentUrl?: string;
      expiryDate?: number;
    };
    forklift: {
      status: 'none' | 'pending' | 'approved' | 'rejected';
      submittedAt?: number;
      reviewedAt?: number;
      rejectionReason?: string;
      documentUrl?: string;
      expiryDate?: number;
    };
    barReady: {
      examPassed: boolean;
      passedAt?: number;
      attempts: number;
    };
  };

  // Computed Tier (calculated from above)
  tier: WorkerTier;

  // Badges (for display)
  badges: string[]; // ['gigzReady', 'basicTools', 'handyTools', 'smartServe', 'forklift', 'barReady']
}
```

### 5.2 New Collection: verification_submissions

```typescript
interface VerificationSubmission {
  id: string;
  workerId: string;
  workerName: string;
  workerEmail: string;
  type: 'tools' | 'smartServe' | 'forklift';
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: number;
  reviewedAt?: number;
  reviewedBy?: string;

  // For tools verification
  toolsList?: string[];
  toolsPhotoUrls?: string[];
  qualifiesFor?: 'none' | 'basic' | 'handy';

  // For certificate verification
  documentUrl?: string;

  // Review result
  rejectionReason?: string;
}
```

### 5.3 Work Collection - Updates

```typescript
interface Work {
  // EXISTING FIELDS (keep all)

  // NEW/UPDATED FIELDS
  typeOfWork: ServiceType;      // Updated enum with new services
  serviceCategory: 'standard' | 'skilled' | 'hospitality' | 'quickGigz';
  requiresTools: boolean;       // Does customer need worker with tools?
  toolsRequired: 'none' | 'basic' | 'handy';
  workerCount: number;          // How many workers requested (default 1)

  // Updated pricing
  priceBreakdown: {
    baseHourlyRate: number;     // Base rate for this service
    toolsBonus: number;         // +$2/hr if tools required
    effectiveHourlyRate: number;// baseHourlyRate + toolsBonus
    regularHours: number;       // Hours at regular rate (up to 8)
    overtimeHours: number;      // Hours at 1.5x rate (after 8)
    regularAmount: number;
    overtimeAmount: number;
    base: number;               // Total base (regular + overtime)
    serviceFee: number;
    bookingFee: number;
    subTotal: number;
    tax: number;
    total: number;
    perWorkerTotal?: number;    // If multiple workers
  };
}
```

---

## 6. UPDATED TYPE DEFINITIONS

### 6.1 Service Types

```typescript
export type ServiceCategory = 'standard' | 'skilled' | 'hospitality' | 'quickGigz';

export type StandardService = 'Moving Help' | 'Landscaping' | 'Packing' | 'General Labour';
export type SkilledService = 'Furniture Assembly' | 'Handyman' | 'Forklift Driver';
export type HospitalityService = 'Waitstaff' | 'Bartender';
export type QuickGigzService = 'Dog Walker' | 'Snow Shoveller' | 'Lawn Mower';

export type ServiceType = StandardService | SkilledService | HospitalityService | QuickGigzService;

export const SERVICE_CATEGORIES: Record<ServiceCategory, ServiceType[]> = {
  standard: ['Moving Help', 'Landscaping', 'Packing', 'General Labour'],
  skilled: ['Furniture Assembly', 'Handyman', 'Forklift Driver'],
  hospitality: ['Waitstaff', 'Bartender'],
  quickGigz: ['Dog Walker', 'Snow Shoveller', 'Lawn Mower'],
};
```

### 6.2 Tool Types

```typescript
export type ToolKitLevel = 'none' | 'basic' | 'handy';

export const BASIC_GIGZKIT = [
  'Drill/Driver + Battery + Charger',
  'Essential Bits (Philips 1-3, Robertson 1-3, Flathead 1-3, T10-T25, Hex)',
  'Allen Keys (Assorted)',
  'Pliers/Channel Locks',
  'Hammer',
];

export const HANDY_GIGZKIT = [
  ...BASIC_GIGZKIT,
  'Measuring Tape',
  'Leveler',
  'Voltage Tester',
  'Stud Finder',
];
```

### 6.3 Duration Options

```typescript
export const DURATION_OPTIONS = [
  { label: '2 hours', value: 2, isMinimum: true },
  { label: '4 hours', value: 4 },
  { label: '6 hours', value: 6 },
  { label: '8 hours', value: 8 },
  { label: 'All Day (8hrs + 2hrs OT)', value: 10, includesOvertime: true },
];

export const QUICK_GIGZ_DURATION_OPTIONS = [
  { label: '1.5 hours', value: 1.5, isMinimum: true },
  { label: '2 hours', value: 2 },
  { label: '3 hours', value: 3 },
];
```

---

## 7. FILES TO CREATE/MODIFY

### New Files to Create:
1. `src/types/tiers.ts` - Tier system types
2. `src/types/services.ts` - Service category types
3. `src/types/tools.ts` - Tool verification types
4. `src/services/tierCalculation.ts` - Tier calculation logic
5. `src/services/verificationService.ts` - Verification submission handling
6. `src/screens/worker/WorkerOnboardingScreen.tsx` - Multi-step onboarding
7. `src/screens/worker/ServiceSelectionScreen.tsx` - Service selection
8. `src/screens/worker/ToolsVerificationScreen.tsx` - Tools verification
9. `src/screens/worker/CertificationUploadScreen.tsx` - Certificate uploads
10. `src/features/barReady/` - BarReady certification course (like GigzReady)
11. `src/components/GigzLabsCards/ToolsVerificationCard.tsx`
12. `src/components/GigzLabsCards/SmartServeCard.tsx`
13. `src/components/GigzLabsCards/ForkliftCard.tsx`

### Files to Modify:
1. `src/types/index.ts` - Add new types
2. `src/services/pricing.ts` - New pricing logic
3. `src/services/matching.ts` - Tier-based matching
4. `src/services/database.ts` - New collection operations
5. `src/screens/AuthScreen.tsx` - Multi-step signup
6. `src/screens/customer/CustomerHomeScreen.tsx` - New booking flow
7. `src/screens/customer/JobBankScreen.tsx` - Updated services
8. `src/screens/worker/WorkerGigzLabsScreen.tsx` - New verification cards
9. `src/context/AuthContext.tsx` - Handle partial signup
10. `firestore.rules` - New collection rules

---

## 8. EXECUTION ORDER

1. **Part 1** (this file): Understand data models, create new types
2. **Part 2**: Worker signup flow and service selection
3. **Part 3**: GigzLabs verification cards (tools, SmartServe, forklift)
4. **Part 4**: Customer booking flow and matching algorithm updates
5. **Part 5**: Pricing engine updates and UI polish

---

## 9. CRITICAL NOTES

1. **DO NOT BREAK EXISTING FUNCTIONALITY** - All changes must be backward compatible
2. **GIT COMMITS** - Commit after each major change for rollback capability
3. **MIGRATE EXISTING DATA** - Existing workers need default values for new fields
4. **TEST EACH STEP** - Verify app still runs after each modification
5. **KEEP EXISTING SCREENS** - Enhance, don't replace unless necessary

---

## NEXT: Proceed to TheBigOne_Part2_WorkerSignup.md
