# TheBigOne - Part 5: Pricing Engine & UI Polish

## EXECUTION INSTRUCTIONS
This is the final part covering the new pricing engine, UI/UX polish, and final integration steps.

---

## 1. NEW PRICING ENGINE

### File: `src/services/pricing.ts` (Complete Rewrite)

```typescript
import { ServiceType, ServiceCategory, ToolKitLevel } from '../types';

// ═══════════════════════════════════════════════════════════════
// PRICING CONSTANTS
// ═══════════════════════════════════════════════════════════════

export const BASE_RATES: Record<string, number> = {
  // Standard General Labour - $20/hr
  'Moving Help': 20,
  'Landscaping': 20,
  'Packing': 20,
  'General Labour': 20,

  // Skilled General Labour - $22/hr
  'Furniture Assembly': 22,
  'Handyman': 22,  // Note: Handyman requires HandyKit, so effectively $25

  // Forklift - $25/hr (specialty skilled)
  'Forklift Driver': 25,

  // Hospitality
  'Waitstaff': 21,
  'Bartender': 24,

  // Quick Gigz - $20/hr
  'Dog Walker': 20,
  'Snow Shoveller': 20,
  'Lawn Mower': 20,
};

export const TOOL_BONUS_PER_HOUR = 2; // +$2/hr for workers with tools

export const SERVICE_FEE_PERCENTAGE = 0.15; // 15%
export const BOOKING_FEE = 5; // $5 flat
export const TAX_RATE = 0.13; // 13% Ontario HST

export const OVERTIME_THRESHOLD_HOURS = 8;
export const OVERTIME_MULTIPLIER = 1.5;

export const MINIMUM_HOURS = {
  standard: 2,
  skilled: 2,
  hospitality: 2,
  quickGigz: 1.5,
};

// ═══════════════════════════════════════════════════════════════
// PRICE CALCULATION
// ═══════════════════════════════════════════════════════════════

export interface PriceCalculationInput {
  serviceType: ServiceType;
  serviceCategory: ServiceCategory;
  durationHours: number;
  requiresTools: boolean;
  workerCount: number;
}

export interface PriceBreakdown {
  // Rates
  baseHourlyRate: number;
  toolsBonus: number;
  effectiveHourlyRate: number;

  // Hours breakdown
  totalHours: number;
  regularHours: number;
  overtimeHours: number;

  // Per worker amounts
  regularAmount: number;
  overtimeAmount: number;
  perWorkerSubtotal: number;

  // Totals
  workerCount: number;
  baseTotal: number;         // All workers combined
  serviceFee: number;
  bookingFee: number;
  subTotal: number;
  tax: number;
  total: number;

  // For display
  formattedTotal: string;
  formattedPerWorker: string;
}

export function calculatePrice(input: PriceCalculationInput): PriceBreakdown {
  const {
    serviceType,
    serviceCategory,
    durationHours,
    requiresTools,
    workerCount,
  } = input;

  // Get base rate for service
  const baseHourlyRate = BASE_RATES[serviceType] || 20;

  // Calculate tools bonus
  const toolsBonus = requiresTools ? TOOL_BONUS_PER_HOUR : 0;
  const effectiveHourlyRate = baseHourlyRate + toolsBonus;

  // Calculate hours (regular vs overtime)
  const regularHours = Math.min(durationHours, OVERTIME_THRESHOLD_HOURS);
  const overtimeHours = Math.max(0, durationHours - OVERTIME_THRESHOLD_HOURS);

  // Calculate per-worker amounts
  const regularAmount = regularHours * effectiveHourlyRate;
  const overtimeAmount = overtimeHours * effectiveHourlyRate * OVERTIME_MULTIPLIER;
  const perWorkerSubtotal = regularAmount + overtimeAmount;

  // Calculate totals for all workers
  const baseTotal = perWorkerSubtotal * workerCount;
  const serviceFee = baseTotal * SERVICE_FEE_PERCENTAGE;
  const bookingFee = BOOKING_FEE;
  const subTotal = baseTotal + serviceFee + bookingFee;
  const tax = subTotal * TAX_RATE;
  const total = subTotal + tax;

  return {
    baseHourlyRate,
    toolsBonus,
    effectiveHourlyRate,
    totalHours: durationHours,
    regularHours,
    overtimeHours,
    regularAmount,
    overtimeAmount,
    perWorkerSubtotal,
    workerCount,
    baseTotal,
    serviceFee,
    bookingFee,
    subTotal,
    tax,
    total,
    formattedTotal: `$${total.toFixed(2)}`,
    formattedPerWorker: `$${perWorkerSubtotal.toFixed(2)}`,
  };
}

// ═══════════════════════════════════════════════════════════════
// WORKER EARNINGS CALCULATION
// ═══════════════════════════════════════════════════════════════

export interface WorkerEarnings {
  baseEarnings: number;      // What worker earns (base + tools)
  overtimeEarnings: number;  // Overtime portion
  totalEarnings: number;     // Total before any deductions
  tipAmount: number;         // Customer tip (if any)
  grandTotal: number;        // Earnings + tip
}

export function calculateWorkerEarnings(
  priceBreakdown: PriceBreakdown,
  tipAmount: number = 0
): WorkerEarnings {
  // Worker earns the base rate portion (not service fee, booking fee, or tax)
  const baseEarnings = priceBreakdown.regularAmount;
  const overtimeEarnings = priceBreakdown.overtimeAmount;
  const totalEarnings = baseEarnings + overtimeEarnings;
  const grandTotal = totalEarnings + tipAmount;

  return {
    baseEarnings,
    overtimeEarnings,
    totalEarnings,
    tipAmount,
    grandTotal,
  };
}

// ═══════════════════════════════════════════════════════════════
// PRICE DISPLAY UTILITIES
// ═══════════════════════════════════════════════════════════════

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function getHourlyRateDisplay(
  serviceType: ServiceType,
  requiresTools: boolean
): string {
  const baseRate = BASE_RATES[serviceType] || 20;
  const toolsBonus = requiresTools ? TOOL_BONUS_PER_HOUR : 0;
  const effectiveRate = baseRate + toolsBonus;

  if (requiresTools) {
    return `$${effectiveRate}/hr ($${baseRate} + $${toolsBonus} tools)`;
  }
  return `$${effectiveRate}/hr`;
}

export function getServiceRateRange(serviceCategory: ServiceCategory): string {
  switch (serviceCategory) {
    case 'standard':
      return '$20-22/hr';
    case 'skilled':
      return '$22-25/hr';
    case 'hospitality':
      return '$21-24/hr';
    case 'quickGigz':
      return '$20/hr';
    default:
      return '$20+/hr';
  }
}
```

---

## 2. FIRESTORE SECURITY RULES UPDATE

### File: `firestore.rules` (Update)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function to check if user owns this document
    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    // Check if worker is GigzReady certified
    function isWorkerCertified() {
      let worker = get(/databases/$(database)/documents/workers/$(request.auth.uid)).data;
      return worker.gigzReady.exam.lastResult == 'passed';
    }

    // Check if worker has completed onboarding
    function hasCompletedOnboarding() {
      let worker = get(/databases/$(database)/documents/workers/$(request.auth.uid)).data;
      return worker.onboardingComplete == true;
    }

    // ═══════════════════════════════════════════════════════════
    // WORKERS COLLECTION
    // ═══════════════════════════════════════════════════════════
    match /workers/{workerId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated() && isOwner(workerId);
      allow update: if isAuthenticated() && isOwner(workerId) && (
        // Allow all updates EXCEPT going online without certification
        !('available' in request.resource.data) ||
        request.resource.data.available == false ||
        (request.resource.data.available == true && isWorkerCertified() && hasCompletedOnboarding())
      );
      allow delete: if false;
    }

    // ═══════════════════════════════════════════════════════════
    // CUSTOMERS COLLECTION
    // ═══════════════════════════════════════════════════════════
    match /customers/{customerId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated() && isOwner(customerId);
      allow update: if isAuthenticated() && isOwner(customerId);
      allow delete: if false;
    }

    // ═══════════════════════════════════════════════════════════
    // WORK (JOBS) COLLECTION
    // ═══════════════════════════════════════════════════════════
    match /work/{workId} {
      allow read: if isAuthenticated() && (
        resource.data.customerId == request.auth.uid ||
        resource.data.workerId == request.auth.uid ||
        request.auth.uid in resource.data.previouslyOfferedTo ||
        resource.data.confirmedWorkerId == request.auth.uid ||
        // Allow reading scheduled_open jobs for GigzPool browsing
        resource.data.status == 'scheduled_open'
      );
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && (
        resource.data.customerId == request.auth.uid ||
        resource.data.workerId == request.auth.uid ||
        request.auth.uid in resource.data.previouslyOfferedTo ||
        resource.data.confirmedWorkerId == request.auth.uid
      );
      allow delete: if false;
    }

    // ═══════════════════════════════════════════════════════════
    // VERIFICATION SUBMISSIONS COLLECTION (NEW)
    // ═══════════════════════════════════════════════════════════
    match /verification_submissions/{submissionId} {
      // Workers can read and create their own submissions
      allow read: if isAuthenticated() && resource.data.workerId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.workerId == request.auth.uid;
      // Workers can update their own pending submissions (to resubmit)
      allow update: if isAuthenticated() &&
        resource.data.workerId == request.auth.uid &&
        resource.data.status == 'pending';
      allow delete: if false;

      // TODO: Add admin role for reviewing submissions
    }

    // ═══════════════════════════════════════════════════════════
    // SUPPORT CASES COLLECTION
    // ═══════════════════════════════════════════════════════════
    match /support_cases/{caseId} {
      allow read: if isAuthenticated() && (
        resource.data.customerId == request.auth.uid ||
        resource.data.workerId == request.auth.uid
      );
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && (
        resource.data.customerId == request.auth.uid ||
        resource.data.workerId == request.auth.uid
      );
      allow delete: if false;
    }
  }
}
```

---

## 3. UI COMPONENT LIBRARY UPDATES

### File: `src/components/ui/ServiceCard.tsx` (New)

```typescript
import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ServiceCardProps {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  selected: boolean;
  onPress: () => void;
  onInfoPress: () => void;
  disabled?: boolean;
  badge?: string;
}

export function ServiceCard({
  name,
  icon,
  selected,
  onPress,
  onInfoPress,
  disabled,
  badge,
}: ServiceCardProps) {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        selected && styles.cardSelected,
        disabled && styles.cardDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={28}
          color={selected ? '#007AFF' : disabled ? '#CCC' : '#333'}
        />
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text
        style={[
          styles.name,
          selected && styles.nameSelected,
          disabled && styles.nameDisabled,
        ]}
        numberOfLines={2}
      >
        {name}
      </Text>
      {selected && (
        <View style={styles.checkmark}>
          <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
        </View>
      )}
      <TouchableOpacity
        style={styles.infoButton}
        onPress={onInfoPress}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="information-circle-outline" size={18} color="#8E8E93" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 100,
    height: 100,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    margin: 6,
  },
  cardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FD',
  },
  cardDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    marginBottom: 8,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: '#FF9500',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  badgeText: {
    fontSize: 8,
    color: '#FFF',
    fontWeight: '700',
  },
  name: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  nameSelected: {
    color: '#007AFF',
    fontWeight: '700',
  },
  nameDisabled: {
    color: '#CCC',
  },
  checkmark: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  infoButton: {
    position: 'absolute',
    bottom: 6,
    right: 6,
  },
});
```

### File: `src/components/ui/CategorySection.tsx` (New)

```typescript
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CategorySectionProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
  onInfoPress?: () => void;
  badge?: string;
}

export function CategorySection({
  title,
  icon,
  children,
  onInfoPress,
  badge,
}: CategorySectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name={icon} size={20} color="#007AFF" />
          <Text style={styles.title}>{title}</Text>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        {onInfoPress && (
          <TouchableOpacity onPress={onInfoPress}>
            <Ionicons name="information-circle-outline" size={22} color="#8E8E93" />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginLeft: 8,
  },
  badge: {
    backgroundColor: '#FF9500',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 10,
    color: '#FFF',
    fontWeight: '700',
  },
  content: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
});
```

---

## 4. SERVICE ICONS MAPPING

### File: `src/constants/serviceIcons.ts` (New)

```typescript
import { Ionicons } from '@expo/vector-icons';

export const SERVICE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  // Standard
  'Moving Help': 'cube-outline',
  'Landscaping': 'leaf-outline',
  'Packing': 'archive-outline',
  'General Labour': 'construct-outline',

  // Skilled
  'Furniture Assembly': 'bed-outline',
  'Handyman': 'hammer-outline',
  'Forklift Driver': 'car-outline',

  // Hospitality
  'Waitstaff': 'restaurant-outline',
  'Bartender': 'wine-outline',

  // Quick Gigz
  'Dog Walker': 'paw-outline',
  'Snow Shoveller': 'snow-outline',
  'Lawn Mower': 'flower-outline',
};

export const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  standard: 'body-outline',
  skilled: 'build-outline',
  hospitality: 'beer-outline',
  quickGigz: 'flash-outline',
};
```

---

## 5. COLOR THEME CONSTANTS

### File: `src/constants/colors.ts` (New)

```typescript
export const COLORS = {
  // Brand Colors
  primary: '#007AFF',
  primaryLight: '#E3F2FD',
  secondary: '#1e9be8',

  // Status Colors
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  info: '#5AC8FA',

  // Neutral Colors
  black: '#000000',
  dark: '#212121',
  gray: '#8E8E93',
  lightGray: '#E5E5EA',
  background: '#F8F9FA',
  white: '#FFFFFF',

  // Tier Colors
  tierBronze: '#CD7F32',
  tierSilver: '#C0C0C0',
  tierGold: '#FFD700',
  tierPlatinum: '#E5E4E2',

  // Category Colors
  standardLabour: '#4CAF50',
  skilledLabour: '#2196F3',
  hospitality: '#9C27B0',
  quickGigz: '#FF9800',
};
```

---

## 6. MIGRATION SCRIPT FOR EXISTING DATA

### File: `src/utils/dataMigration.ts` (New)

```typescript
import { db } from '../config/firebase';
import { Worker } from '../types';

/**
 * Migrates existing worker documents to new schema
 * Run this once when deploying the update
 */
export async function migrateWorkerData(): Promise<void> {
  console.log('[Migration] Starting worker data migration...');

  const workersSnapshot = await db.collection('workers').get();
  const batch = db.batch();
  let count = 0;

  workersSnapshot.forEach((doc) => {
    const worker = doc.data() as any;

    // Skip if already migrated
    if (worker.onboardingComplete !== undefined) {
      console.log(`[Migration] Worker ${doc.id} already migrated, skipping`);
      return;
    }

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

    // Build migration update
    const updates = {
      // Onboarding status (existing workers are complete)
      onboardingComplete: true,
      onboardingStep: 'complete',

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

      // Calculate initial tier
      tier: worker.gigzReady?.exam?.lastResult === 'passed' ? 1 : 0,

      // Calculate initial badges
      badges: worker.gigzReady?.exam?.lastResult === 'passed' ? ['gigzReady'] : [],
    };

    batch.update(doc.ref, updates);
    count++;
  });

  await batch.commit();
  console.log(`[Migration] Migrated ${count} workers successfully`);
}

/**
 * Migrates existing work documents to new schema
 */
export async function migrateWorkData(): Promise<void> {
  console.log('[Migration] Starting work data migration...');

  const workSnapshot = await db.collection('work').get();
  const batch = db.batch();
  let count = 0;

  workSnapshot.forEach((doc) => {
    const work = doc.data() as any;

    // Skip if already has new fields
    if (work.serviceCategory !== undefined) {
      return;
    }

    // Determine category from work type
    let serviceCategory = 'standard';
    if (['Furniture Assembly', 'Handyman'].includes(work.typeOfWork)) {
      serviceCategory = 'skilled';
    }

    const updates = {
      serviceCategory,
      requiresTools: false,
      toolsRequired: 'none',
      workerCount: 1,
    };

    batch.update(doc.ref, updates);
    count++;
  });

  await batch.commit();
  console.log(`[Migration] Migrated ${count} work documents successfully`);
}
```

---

## 7. FINAL INTEGRATION CHECKLIST

### Phase 1: Foundation (Do First)
- [ ] Create new type files (tiers.ts, services.ts, tools.ts)
- [ ] Update types/index.ts with all new types
- [ ] Create constants files (colors.ts, serviceIcons.ts)
- [ ] Update pricing.ts with new pricing engine
- [ ] Create tierCalculation.ts service
- [ ] Update firestore.rules
- [ ] Run data migration script

### Phase 2: Worker Flow
- [ ] Update AuthScreen.tsx for multi-step signup
- [ ] Create ServiceSelectionScreen.tsx
- [ ] Create ToolsCheckScreen.tsx
- [ ] Create OnboardingCompleteScreen.tsx
- [ ] Update WorkerNavigator.tsx
- [ ] Update AuthContext.tsx for onboarding state

### Phase 3: GigzLabs Verification
- [ ] Create ToolsVerificationCard.tsx & Screen
- [ ] Create SmartServeCard.tsx & Screen
- [ ] Create ForkliftCard.tsx & Screen
- [ ] Create BarReady course feature
- [ ] Update WorkerGigzLabsScreen.tsx
- [ ] Create verificationService.ts

### Phase 4: Customer Flow
- [ ] Update CustomerHomeScreen.tsx service selection
- [ ] Add search functionality
- [ ] Add tools requirement step
- [ ] Add worker count selection
- [ ] Update duration options
- [ ] Update quote display
- [ ] Update JobBankScreen.tsx (GigzPool)

### Phase 5: Matching & Backend
- [ ] Update matching.ts with eligibility logic
- [ ] Update database.ts createWork function
- [ ] Update jobOfferManagement.ts for new requirements
- [ ] Test full flow end-to-end

### Phase 6: Polish & Testing
- [ ] UI consistency check across all screens
- [ ] Test all verification flows
- [ ] Test worker matching with various tiers
- [ ] Test pricing calculations
- [ ] Test backward compatibility with existing data
- [ ] Performance testing with Firebase

---

## 8. GIT COMMIT STRATEGY

After each major section, commit with descriptive message:

```bash
# After Phase 1
git add . && git commit -m "Add new type definitions and pricing engine for tier system"

# After Phase 2
git add . && git commit -m "Implement multi-step worker onboarding flow"

# After Phase 3
git add . && git commit -m "Add GigzLabs verification cards for tools and certifications"

# After Phase 4
git add . && git commit -m "Update customer booking flow with new service categories"

# After Phase 5
git add . && git commit -m "Update matching algorithm for tier-based worker selection"

# After Phase 6
git add . && git commit -m "Polish UI and complete tier system integration"
```

---

## 9. TESTING SCENARIOS

### Worker Tests:
1. New worker signup → service selection → tools check → complete
2. Existing worker login → verify data migration worked
3. Worker submits tools verification → appears in pending
4. Worker goes online (requires GigzReady)
5. Worker with tools gets matched to tool-required jobs

### Customer Tests:
1. Book standard job without tools → any Tier 1+ worker matched
2. Book standard job with tools → only Tier 2+ matched
3. Book skilled job (Furniture Assembly) → Tier 3+ matched
4. Book Handyman job → requires HandyGigz + Handy tools
5. Book Bartender → requires SmartServe + BarReady
6. Book with multiple workers → pricing correct

### Pricing Tests:
1. 2 hours Moving Help no tools = $20×2 + fees + tax
2. 4 hours Furniture Assembly with tools = ($22+$2)×4 + fees + tax
3. All Day (10 hours) = 8×rate + 2×(rate×1.5) + fees + tax
4. 2 workers × 4 hours = single worker price × 2

---

## 10. ROLLBACK PLAN

If critical issues arise:
1. Keep old `workType` field alongside `serviceCategories`
2. Keep old pricing logic in separate function
3. Feature flags could disable new flows
4. Database migration is additive (doesn't delete old fields)

---

## EXECUTION COMPLETE

When you've finished all parts:
1. Run full app test on iOS and Android
2. Verify Firebase data looks correct
3. Test with real device for location services
4. Document any issues in CHECKPOINT.md
5. Update README.md with new features

---

## SUMMARY OF ALL FILES TO CREATE

### New Files (31 total):
```
src/types/tiers.ts
src/types/services.ts
src/types/tools.ts
src/services/tierCalculation.ts
src/services/verificationService.ts
src/utils/dataMigration.ts
src/constants/colors.ts
src/constants/serviceIcons.ts
src/components/ui/ServiceCard.tsx
src/components/ui/CategorySection.tsx
src/components/GigzLabsCards/ToolsVerificationCard.tsx
src/components/GigzLabsCards/SmartServeCard.tsx
src/components/GigzLabsCards/ForkliftCard.tsx
src/screens/worker/ServiceSelectionScreen.tsx
src/screens/worker/ToolsCheckScreen.tsx
src/screens/worker/OnboardingCompleteScreen.tsx
src/screens/worker/ServiceInfoScreen.tsx
src/screens/worker/ToolsVerificationScreen.tsx
src/screens/worker/SmartServeVerificationScreen.tsx
src/screens/worker/ForkliftVerificationScreen.tsx
src/features/barReady/index.ts
src/features/barReady/types.ts
src/features/barReady/content.ts
src/features/barReady/BarReadyFlow.tsx
src/features/barReady/components/BarExamFlow.tsx
```

### Files to Modify (12 total):
```
src/types/index.ts
src/services/pricing.ts
src/services/matching.ts
src/services/database.ts
src/screens/AuthScreen.tsx
src/screens/customer/CustomerHomeScreen.tsx
src/screens/customer/JobBankScreen.tsx
src/screens/worker/WorkerGigzLabsScreen.tsx
src/context/AuthContext.tsx
src/navigation/WorkerNavigator.tsx
firestore.rules
firestore.indexes.json
```

---

# END OF THEBIGONE EXECUTION PLAN
