# TheBigOne - Part 4: Customer Booking Flow & Matching Algorithm

## EXECUTION INSTRUCTIONS
This part covers updates to the customer booking flow and the worker matching algorithm.

---

## 1. UPDATED CUSTOMER BOOKING FLOW

### Current Flow (Keep):
```
1. Select location on map
2. Choose work type
3. Choose duration
4. See quote
5. Confirm & pay
```

### New Flow:
```
1. Select location on map
2. Choose service category & type (with search)
3. Choose if tools required
4. Choose worker count
5. Choose duration (with new options)
6. See detailed quote
7. Confirm & pay
```

---

## 2. SERVICE SELECTION UI

### File: `src/screens/customer/CustomerHomeScreen.tsx` (Modify)

### New Service Selection Component:

```
┌─────────────────────────────────────┐
│  What help do you need?             │
│                                     │
│  🔍 [Search services...]            │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ STANDARD GENERAL LABOUR     │   │
│  │                              │   │
│  │ ┌────────┐ ┌────────┐       │   │
│  │ │ Moving │ │ Land-  │       │   │
│  │ │ Help   │ │ scape  │       │   │
│  │ └────────┘ └────────┘       │   │
│  │ ┌────────┐ ┌────────┐       │   │
│  │ │Packing │ │General │       │   │
│  │ │        │ │Labour  │       │   │
│  │ └────────┘ └────────┘       │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ SKILLED LABOUR              │   │
│  │ ┌────────┐ ┌────────┐       │   │
│  │ │Furniture│ │Handyman│       │   │
│  │ │Assembly│ │        │       │   │
│  │ └────────┘ └────────┘       │   │
│  │ ┌────────┐                  │   │
│  │ │Forklift│                  │   │
│  │ │Driver  │                  │   │
│  │ └────────┘                  │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ HOSPITALITY 🍸               │   │
│  │ ┌────────┐ ┌────────┐       │   │
│  │ │Waitstaff│ │Bartender│      │   │
│  │ └────────┘ └────────┘       │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ QUICK GIGZ ⚡                │   │
│  │ ┌────────┐ ┌────────┐       │   │
│  │ │  Dog   │ │  Snow  │       │   │
│  │ │ Walker │ │ Shovel │       │   │
│  │ └────────┘ └────────┘       │   │
│  │ ┌────────┐                  │   │
│  │ │  Lawn  │                  │   │
│  │ │  Mow   │                  │   │
│  │ └────────┘                  │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

### Search Functionality:
```typescript
const ALL_SERVICES = [
  { name: 'Moving Help', category: 'standard', keywords: ['move', 'moving', 'furniture', 'boxes', 'relocation'] },
  { name: 'Landscaping', category: 'standard', keywords: ['yard', 'garden', 'outdoor', 'lawn', 'plants'] },
  { name: 'Packing', category: 'standard', keywords: ['pack', 'boxes', 'moving', 'organize'] },
  { name: 'General Labour', category: 'standard', keywords: ['help', 'labor', 'work', 'general', 'misc'] },
  { name: 'Furniture Assembly', category: 'skilled', keywords: ['ikea', 'assemble', 'build', 'furniture', 'desk', 'chair', 'bed'] },
  { name: 'Handyman', category: 'skilled', keywords: ['repair', 'fix', 'install', 'mount', 'hang', 'shelf', 'tv'] },
  { name: 'Forklift Driver', category: 'skilled', keywords: ['forklift', 'warehouse', 'heavy', 'lifting', 'pallet'] },
  { name: 'Waitstaff', category: 'hospitality', keywords: ['waiter', 'waitress', 'server', 'event', 'party', 'catering'] },
  { name: 'Bartender', category: 'hospitality', keywords: ['bar', 'drinks', 'cocktails', 'event', 'party'] },
  { name: 'Dog Walker', category: 'quickGigz', keywords: ['dog', 'pet', 'walk', 'walking', 'animal'] },
  { name: 'Snow Shoveller', category: 'quickGigz', keywords: ['snow', 'shovel', 'driveway', 'winter', 'ice'] },
  { name: 'Lawn Mower', category: 'quickGigz', keywords: ['lawn', 'grass', 'mow', 'cut', 'yard'] },
];

function searchServices(query: string): typeof ALL_SERVICES {
  const lowerQuery = query.toLowerCase();
  return ALL_SERVICES.filter(service =>
    service.name.toLowerCase().includes(lowerQuery) ||
    service.keywords.some(kw => kw.includes(lowerQuery))
  );
}
```

### No Results Found:
```
┌─────────────────────────────────────┐
│  No results for "plumbing"          │
│                                     │
│  We're working hard on adding new   │
│  services! If you need something    │
│  not on our list, try General       │
│  Labour!                            │
│                                     │
│  [ Select General Labour ]          │
└─────────────────────────────────────┘
```

---

## 3. TOOLS REQUIREMENT STEP

### After Service Selection:

```
┌─────────────────────────────────────┐
│  Does your worker need tools?       │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ YES, bring tools            │   │
│  │ +$2/hr for workers with     │   │
│  │ verified tool kits          │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ NO, I have tools            │   │
│  │ Standard rate applies       │   │
│  └─────────────────────────────┘   │
│                                     │
│  ℹ️ What tools do workers bring?    │
└─────────────────────────────────────┘
```

### Tools Info Modal:
When user taps ℹ️:

```
┌─────────────────────────────────────┐
│  Worker Tool Kits                   │
│                                 ✕   │
│                                     │
│  BASIC GIGZKIT                      │
│  Workers with Basic kit bring:      │
│  • Drill/Driver                     │
│  • Essential bits & Allen keys      │
│  • Pliers & Hammer                  │
│                                     │
│  Best for: Furniture assembly,      │
│  basic mounting, simple repairs     │
│                                     │
│  ─────────────────────────────      │
│                                     │
│  HANDY GIGZKIT                      │
│  Everything in Basic, plus:         │
│  • Measuring tape & Leveler         │
│  • Voltage tester & Stud finder     │
│                                     │
│  Best for: Handyman work, wall      │
│  mounting, electrical-adjacent      │
│  tasks                              │
│                                     │
│  ─────────────────────────────      │
│                                     │
│  WHAT YOU SHOULD PROVIDE:           │
│  • Specialized tools for your job   │
│  • Consumables (screws, nails, etc) │
│  • Safety equipment for your space  │
│                                     │
│         [ Got it ]                  │
└─────────────────────────────────────┘
```

### Tool Selection Logic:
```typescript
// For services that typically need tools
const TOOL_RELEVANT_SERVICES = [
  'Moving Help',      // Sometimes need dollies, straps
  'Furniture Assembly', // Almost always
  'Handyman',         // Always
  'Landscaping',      // Sometimes
];

// Show tools question only for relevant services
const showToolsQuestion = TOOL_RELEVANT_SERVICES.includes(selectedService);

// If not relevant, default to no tools required
if (!showToolsQuestion) {
  setRequiresTools(false);
}
```

---

## 4. WORKER COUNT SELECTION

### After Tools Selection:

```
┌─────────────────────────────────────┐
│  How many workers do you need?      │
│                                     │
│   ┌───┐                             │
│   │ 1 │  ← Default                  │
│   └───┘                             │
│                                     │
│   [ - ]  1 worker  [ + ]            │
│                                     │
│  💡 Tip: For moving jobs, 2+        │
│  workers are recommended for        │
│  heavy furniture.                   │
│                                     │
│  Price shown is per worker.         │
└─────────────────────────────────────┘
```

### Worker Count Recommendations:
```typescript
const WORKER_RECOMMENDATIONS = {
  'Moving Help': {
    tip: 'For moving, 2+ workers are recommended for heavy furniture and efficiency.',
    suggested: 2,
  },
  'Furniture Assembly': {
    tip: 'Most assembly can be done by 1 worker. Add more for large or multiple items.',
    suggested: 1,
  },
  'Event Help': {
    tip: 'Depends on event size. Consider 1 worker per 20-30 guests.',
    suggested: 1,
  },
  // ... etc
};
```

---

## 5. DURATION SELECTION

### Updated Duration Options:

```
┌─────────────────────────────────────┐
│  How long do you need help?         │
│                                     │
│  ○ 2 hours (minimum)                │
│  ○ 4 hours                          │
│  ○ 6 hours                          │
│  ○ 8 hours                          │
│  ● All Day (8hrs + 2hrs OT)         │
│                                     │
│  ⏱️ Overtime Rate: After 8 hours,   │
│  rate increases to 1.5x             │
│                                     │
│  Need to extend during the job?     │
│  You can add time from the job      │
│  status screen.                     │
│                                     │
│  [ Schedule Later → ]               │
│  Book for a future date in GigzPool │
└─────────────────────────────────────┘
```

### Quick Gigz Duration (Different):
```
┌─────────────────────────────────────┐
│  How long do you need help?         │
│                                     │
│  ○ 1.5 hours (minimum)              │
│  ○ 2 hours                          │
│  ○ 3 hours                          │
│                                     │
│  Quick Gigz are designed for        │
│  shorter tasks!                     │
└─────────────────────────────────────┘
```

### Duration Logic:
```typescript
const STANDARD_DURATIONS = [
  { label: '2 hours', value: 2, isMinimum: true },
  { label: '4 hours', value: 4 },
  { label: '6 hours', value: 6 },
  { label: '8 hours', value: 8 },
  { label: 'All Day (8hrs + 2hrs OT)', value: 10, includesOvertime: true, overtimeHours: 2 },
];

const QUICK_GIGZ_DURATIONS = [
  { label: '1.5 hours', value: 1.5, isMinimum: true },
  { label: '2 hours', value: 2 },
  { label: '3 hours', value: 3 },
];

function getDurationOptions(serviceCategory: ServiceCategory) {
  return serviceCategory === 'quickGigz'
    ? QUICK_GIGZ_DURATIONS
    : STANDARD_DURATIONS;
}
```

---

## 6. UPDATED QUOTE DISPLAY

### Quote Breakdown:

```
┌─────────────────────────────────────┐
│  YOUR QUOTE                         │
│                                     │
│  Furniture Assembly                 │
│  1 worker × 4 hours                 │
│  With tools: Yes (+$2/hr)           │
│                                     │
│  ─────────────────────────────      │
│                                     │
│  Base rate:         $22/hr          │
│  Tools bonus:       +$2/hr          │
│  Effective rate:    $24/hr          │
│                                     │
│  4 hrs × $24/hr =         $96.00    │
│  Service fee (15%):       $14.40    │
│  Booking fee:              $5.00    │
│                           ────────  │
│  Subtotal:               $115.40    │
│  Tax (13%):               $15.00    │
│                           ────────  │
│  TOTAL:                  $130.40    │
│                                     │
│      [ Confirm & Request Help ]     │
└─────────────────────────────────────┘
```

### All Day Quote (with overtime):
```
┌─────────────────────────────────────┐
│  YOUR QUOTE                         │
│                                     │
│  Moving Help                        │
│  2 workers × All Day                │
│  With tools: No                     │
│                                     │
│  ─────────────────────────────      │
│                                     │
│  Base rate:         $20/hr          │
│                                     │
│  PER WORKER:                        │
│  Regular (8 hrs × $20):    $160.00  │
│  Overtime (2 hrs × $30):    $60.00  │
│  Worker subtotal:          $220.00  │
│                                     │
│  × 2 workers =            $440.00   │
│  Service fee (15%):        $66.00   │
│  Booking fee:               $5.00   │
│                           ────────  │
│  Subtotal:                $511.00   │
│  Tax (13%):                $66.43   │
│                           ────────  │
│  TOTAL:                   $577.43   │
│                                     │
│      [ Confirm & Request Help ]     │
└─────────────────────────────────────┘
```

---

## 7. MATCHING ALGORITHM UPDATES

### File: `src/services/matching.ts` (Modify)

### New Matching Logic:
```typescript
interface JobRequirements {
  serviceType: ServiceType;
  serviceCategory: ServiceCategory;
  requiresTools: boolean;
  toolsRequired: ToolKitLevel;
  location: Location;
}

export async function findEligibleWorkers(
  requirements: JobRequirements
): Promise<WorkerWithDistance[]> {
  const { serviceType, serviceCategory, requiresTools, toolsRequired, location } = requirements;

  // Step 1: Query workers who offer this service
  let query = db.collection('workers')
    .where('available', '==', true)
    .where('onboardingComplete', '==', true);

  // Step 2: Get all available workers and filter in-memory
  // (Firestore doesn't support array-contains with multiple conditions well)
  const snapshot = await query.get();
  const workers: Worker[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Worker));

  // Step 3: Filter by service type
  const serviceWorkers = workers.filter(worker => {
    const categories = worker.serviceCategories || {};

    switch (serviceCategory) {
      case 'standard':
        return categories.standardLabour?.includes(serviceType);
      case 'skilled':
        return categories.skilledLabour?.includes(serviceType);
      case 'hospitality':
        return categories.hospitality?.includes(serviceType);
      case 'quickGigz':
        return categories.quickGigz?.includes(serviceType);
      default:
        return false;
    }
  });

  // Step 4: Filter by GigzReady certification
  const certifiedWorkers = serviceWorkers.filter(worker =>
    worker.gigzReady?.exam?.lastResult === 'passed'
  );

  // Step 5: Filter by tool requirements
  const toolEligibleWorkers = certifiedWorkers.filter(worker => {
    if (!requiresTools || toolsRequired === 'none') {
      return true; // No tools required, all certified workers eligible
    }

    if (toolsRequired === 'basic') {
      return worker.tools?.hasBasicKit || worker.tools?.hasHandyKit;
    }

    if (toolsRequired === 'handy') {
      return worker.tools?.hasHandyKit;
    }

    return true;
  });

  // Step 6: Filter by special certifications
  const fullyEligibleWorkers = toolEligibleWorkers.filter(worker => {
    // Hospitality requires SmartServe
    if (serviceCategory === 'hospitality') {
      if (worker.certifications?.smartServe?.status !== 'approved') {
        return false;
      }
    }

    // Bartender requires BarReady exam
    if (serviceType === 'Bartender') {
      if (!worker.certifications?.barReady?.examPassed) {
        return false;
      }
    }

    // Forklift requires certification
    if (serviceType === 'Forklift Driver') {
      if (worker.certifications?.forklift?.status !== 'approved') {
        return false;
      }
    }

    // Handyman requires HandyGigz and Handy tools
    if (serviceType === 'Handyman') {
      if (worker.handyGigz?.exam?.lastResult !== 'passed') {
        return false;
      }
      if (!worker.tools?.hasHandyKit) {
        return false;
      }
    }

    return true;
  });

  // Step 7: Calculate distance and sort
  const workersWithDistance = fullyEligibleWorkers.map(worker => ({
    worker,
    distance: calculateDistance(
      location.latitude,
      location.longitude,
      worker.location.latitude,
      worker.location.longitude
    ),
  }));

  // Sort by distance (closest first)
  workersWithDistance.sort((a, b) => a.distance - b.distance);

  return workersWithDistance;
}
```

### Service-Specific Requirements Table:
```typescript
const SERVICE_REQUIREMENTS = {
  // Standard - just GigzReady
  'Moving Help': { gigzReady: true },
  'Landscaping': { gigzReady: true },
  'Packing': { gigzReady: true },
  'General Labour': { gigzReady: true },

  // Skilled
  'Furniture Assembly': { gigzReady: true, handyGigz: true },
  'Handyman': { gigzReady: true, handyGigz: true, handyTools: true },
  'Forklift Driver': { gigzReady: true, forkliftCert: true },

  // Hospitality
  'Waitstaff': { gigzReady: true, smartServe: true },
  'Bartender': { gigzReady: true, smartServe: true, barReady: true },

  // Quick Gigz
  'Dog Walker': { gigzReady: true },
  'Snow Shoveller': { gigzReady: true },
  'Lawn Mower': { gigzReady: true },
};
```

---

## 8. JOB CREATION UPDATES

### File: `src/services/database.ts` (Modify)

### Updated createWork function:
```typescript
interface CreateWorkParams {
  customerId: string;
  typeOfWork: ServiceType;
  serviceCategory: ServiceCategory;
  locationOfWork: Location;
  durationOfWork: number;
  requiresTools: boolean;
  toolsRequired: ToolKitLevel;
  workerCount: number;
  price: number;
  priceBreakdown: PriceBreakdown;
}

export async function createWork(params: CreateWorkParams): Promise<string> {
  const workRef = db.collection('work').doc();

  const workData: Work = {
    id: workRef.id,
    customerId: params.customerId,
    typeOfWork: params.typeOfWork,
    serviceCategory: params.serviceCategory,
    locationOfWork: params.locationOfWork,
    durationOfWork: params.durationOfWork,
    requiresTools: params.requiresTools,
    toolsRequired: params.toolsRequired,
    workerCount: params.workerCount,
    price: params.price,
    priceBreakdown: params.priceBreakdown,
    date: Date.now(),
    status: 'requested',
  };

  await workRef.set(workData);
  return workRef.id;
}
```

---

## 9. CUSTOMER GIGZLABS SCREEN

### File: `src/screens/customer/GigzLabsScreen.tsx` (Modify)

### Add Info Card for Tools:
```
┌─────────────────────────────────────┐
│  GigzLabs                           │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 🔧 Understanding Worker Tools│   │
│  │                              │   │
│  │ Learn about tool kits,       │   │
│  │ what workers bring, and      │   │
│  │ what you should provide.     │   │
│  │                              │   │
│  │        [ Learn More ]        │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 📋 Service Guide             │   │
│  │                              │   │
│  │ Detailed info about each     │   │
│  │ service type and what to     │   │
│  │ expect.                      │   │
│  │                              │   │
│  │        [ View Guide ]        │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

---

## 10. GIGZPOOL UPDATES

### File: `src/screens/customer/JobBankScreen.tsx` (Modify)

### Update service categories and search to match new services:
- Use same `ALL_SERVICES` array
- Same search functionality
- Same tool selection
- Same duration options

---

## 11. IMPLEMENTATION CHECKLIST

- [ ] Update CustomerHomeScreen.tsx with new service selection
- [ ] Add search functionality to service selection
- [ ] Add tools requirement step
- [ ] Add worker count selection
- [ ] Update duration options (including All Day with OT)
- [ ] Update quote display with detailed breakdown
- [ ] Update matching.ts with new eligibility logic
- [ ] Update database.ts createWork function
- [ ] Update JobBankScreen.tsx (GigzPool) with new services
- [ ] Add customer GigzLabs info cards
- [ ] Create service info modals/screens
- [ ] Test full booking flow
- [ ] Test matching with various requirements

---

## NEXT: Proceed to TheBigOne_Part5_PricingAndUI.md
