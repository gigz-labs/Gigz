# TheBigOne - Part 2: Worker Signup & Service Selection Flow

## EXECUTION INSTRUCTIONS
This part covers the new multi-screen worker signup process and service selection.

---

## 1. NEW WORKER SIGNUP FLOW

### Flow Overview:
```
Screen 1: Basic Info → Creates account in Firebase (partial signup)
Screen 2: Service Selection → What services they want to offer
Screen 3: Tools Check → Do they have tools? (conditional on services)
Screen 4: Certifications Notice → What they need to complete in GigzLabs
Screen 5: Worker Home → Can start GigzReady to go online
```

---

## 2. SCREEN 1: BASIC INFORMATION

### File: `src/screens/AuthScreen.tsx` (Modify existing)

### Fields Required:
```typescript
interface WorkerSignupBasicInfo {
  firstName: string;       // Required
  lastName: string;        // Required
  middleName?: string;     // Optional
  email: string;           // Required
  phoneNumber: string;     // Required
  password: string;        // Required, min 8 chars
  confirmPassword: string; // Must match
}
```

### UI Requirements:
- Clean, modern form with proper validation
- Show password strength indicator
- Phone number with country code picker (default +1)
- "Sign Up" button creates account immediately
- Show loading state during account creation

### On Sign Up Press:
1. Validate all fields
2. Create Firebase Auth account
3. Create Firestore worker document with:
   ```typescript
   {
     id: firebaseUid,
     name: `${firstName} ${lastName}`,
     firstName,
     lastName,
     middleName: middleName || null,
     email,
     phoneNumber,
     createdAt: Date.now(),
     onboardingComplete: false,
     onboardingStep: 'basic_info',
     available: false,
     // Initialize empty service categories
     serviceCategories: {
       standardLabour: [],
       skilledLabour: [],
       hospitality: [],
       quickGigz: [],
     },
     tools: {
       hasBasicKit: false,
       hasHandyKit: false,
       verificationStatus: 'none',
     },
     certifications: {
       smartServe: { status: 'none' },
       forklift: { status: 'none' },
       barReady: { examPassed: false, attempts: 0 },
     },
     tier: 0, // Not yet qualified for any tier
     badges: [],
     // Legacy field for backward compatibility
     workType: [],
   }
   ```
4. Navigate to Service Selection screen

### IMPORTANT - Partial Signup Handling:
- If user exits app after Screen 1, they can log back in
- On next login, check `onboardingStep` and resume from that screen
- Add to AuthContext: `isOnboardingComplete` state

---

## 3. SCREEN 2: SERVICE SELECTION

### File: `src/screens/worker/ServiceSelectionScreen.tsx` (New file)

### UI Layout:
```
┌─────────────────────────────────────┐
│         What services would         │
│         you like to offer?          │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ STANDARD GENERAL LABOUR     │   │
│  │ ┌─────┐ ┌─────┐ ┌─────┐    │   │
│  │ │Moving│ │Land-│ │Pack-│ ℹ️ │   │
│  │ │Help ✓│ │scape│ │ing ✓│    │   │
│  │ └─────┘ └─────┘ └─────┘    │   │
│  │ ┌─────┐                     │   │
│  │ │Gen. │                     │   │
│  │ │Labour│                    │   │
│  │ └─────┘                     │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ SKILLED GENERAL LABOUR      │   │
│  │ ┌─────┐ ┌─────┐ ┌─────┐  ℹ️│   │
│  │ │Furn.│ │Handy│ │Fork- │    │   │
│  │ │Assem│ │man  │ │lift  │    │   │
│  │ └─────┘ └─────┘ └─────┘    │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ HOSPITALITY  🍸              │   │
│  │ ┌─────┐ ┌─────┐          ℹ️ │   │
│  │ │Wait-│ │Bar- │              │   │
│  │ │staff│ │tender│             │   │
│  │ └─────┘ └─────┘             │   │
│  │ ⚠️ Requires SmartServe       │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ QUICK GIGZ  ⚡               │   │
│  │ ┌─────┐ ┌─────┐ ┌─────┐  ℹ️│   │
│  │ │Dog  │ │Snow │ │Lawn │    │   │
│  │ │Walk │ │Shovel│ │Mow  │    │   │
│  │ └─────┘ └─────┘ └─────┘    │   │
│  └─────────────────────────────┘   │
│                                     │
│         [    Continue    ]          │
└─────────────────────────────────────┘
```

### Category Cards:
- Each category is a collapsible card
- ℹ️ button opens detailed info screen for that category
- Services are selectable chips/toggles
- Visual feedback when selected (checkmark, color change)

### Info Screens (Per Category):
Create detailed info screens explaining:
- What each service entails
- Physical requirements (e.g., "Moving may require lifting 50+ lbs")
- What customers expect
- Earning potential

### Special Handling - Hospitality:
When worker selects Waitstaff or Bartender:
```typescript
// Show modal/alert
Alert: "Do you have your SmartServe?"
- [Yes] → Continue, will need to upload proof in GigzLabs
- [No] → Show info panel with:
  "To work Hospitality jobs, you need a valid SmartServe license.
   Get yours at: https://smartserve.ca
   You can still select these services and upload your license later."
```

### Special Handling - Bartender:
Additional notice:
```
"Bartenders must also pass the BarReady exam in GigzLabs
 and demonstrate mixology knowledge."
```

### Special Handling - Forklift Driver:
```typescript
// Show modal
Alert: "Forklift certification required"
"You'll need to upload proof of forklift certification in GigzLabs.
 Get certified at: [local certification link]"
```

### On Continue:
1. Save selected services to worker document:
   ```typescript
   await updateWorker(workerId, {
     serviceCategories: {
       standardLabour: selectedStandard,
       skilledLabour: selectedSkilled,
       hospitality: selectedHospitality,
       quickGigz: selectedQuickGigz,
     },
     // Legacy compatibility
     workType: [...allSelectedServices],
     onboardingStep: 'services',
   });
   ```
2. Navigate to Tools Check screen

---

## 4. SCREEN 3: TOOLS CHECK

### File: `src/screens/worker/ToolsCheckScreen.tsx` (New file)

### When to Show:
- Always show this screen (all workers can potentially have tools)
- Even if they only selected Quick Gigz, they might want to add tools later

### UI Layout:
```
┌─────────────────────────────────────┐
│            Do you have              │
│           your own tools?           │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 💰 Earn up to $2/hr extra!   │   │
│  │                              │   │
│  │ Workers with verified tools  │   │
│  │ earn more per job.           │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ BASIC GIGZKIT               │   │
│  │                              │   │
│  │ • Drill/Driver + Battery    │   │
│  │ • Essential Bits            │   │
│  │ • Allen Keys (Assorted)     │   │
│  │ • Pliers/Channel Locks      │   │
│  │ • Hammer                    │   │
│  │                              │   │
│  │ [View Full Requirements] ℹ️  │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ HANDY GIGZKIT (For Handyman)│   │
│  │                              │   │
│  │ Everything in Basic, plus:  │   │
│  │ • Measuring Tape            │   │
│  │ • Leveler                   │   │
│  │ • Voltage Tester            │   │
│  │ • Stud Finder               │   │
│  │                              │   │
│  │ [View Full Requirements] ℹ️  │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌───────────┐  ┌───────────┐      │
│  │  I have   │  │  I don't  │      │
│  │  tools    │  │have tools │      │
│  └───────────┘  └───────────┘      │
│                                     │
│  "You can verify tools later in    │
│   GigzLabs to start earning more"  │
└─────────────────────────────────────┘
```

### If "I have tools" selected:
1. Navigate to Tool Verification screen (or skip for now)
2. Or show option: "Verify now" vs "Verify later in GigzLabs"
3. For signup flow, recommend "Verify later" to complete onboarding faster

### If "I don't have tools" selected:
1. Save and continue
2. Show encouraging message: "No problem! You can always get tools later."

### On Continue:
```typescript
await updateWorker(workerId, {
  onboardingStep: 'tools',
});
```

---

## 5. SCREEN 4: ONBOARDING COMPLETE

### File: `src/screens/worker/OnboardingCompleteScreen.tsx` (New file)

### UI Layout:
```
┌─────────────────────────────────────┐
│                                     │
│            🎉 Welcome!              │
│                                     │
│   Your account is set up!           │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ NEXT STEPS TO START EARNING │   │
│  │                              │   │
│  │ ✅ Account Created           │   │
│  │                              │   │
│  │ ⏳ Complete GigzReady        │   │
│  │    (Required to go online)   │   │
│  │                              │   │
│  │ ⏳ Verify Tools (Optional)   │   │
│  │    Earn +$2/hr with tools    │   │
│  │                              │   │
│  │ ⏳ Upload SmartServe         │   │ (if hospitality selected)
│  │    (Required for Hospitality)│   │
│  │                              │   │
│  │ ⏳ Upload Forklift Cert      │   │ (if forklift selected)
│  │    (Required for Forklift)   │   │
│  └─────────────────────────────┘   │
│                                     │
│        [ Go to Home Screen ]        │
│                                     │
└─────────────────────────────────────┘
```

### On Complete:
```typescript
await updateWorker(workerId, {
  onboardingComplete: true,
  onboardingStep: 'complete',
});
// Navigate to WorkerHomeScreen
```

---

## 6. AUTH CONTEXT UPDATES

### File: `src/context/AuthContext.tsx` (Modify)

### Add to AuthContext:
```typescript
interface AuthContextType {
  // Existing...

  // New
  isOnboardingComplete: boolean;
  onboardingStep: 'basic_info' | 'services' | 'tools' | 'complete' | null;
}
```

### On Auth State Change:
```typescript
// After loading user profile
if (role === 'worker' && userProfile) {
  const worker = userProfile as Worker;
  setIsOnboardingComplete(worker.onboardingComplete ?? true); // Default true for existing workers
  setOnboardingStep(worker.onboardingStep ?? 'complete');
}
```

---

## 7. NAVIGATION UPDATES

### File: `src/navigation/WorkerNavigator.tsx` (Modify)

### Add Onboarding Screens to Stack:
```typescript
<Stack.Screen name="ServiceSelection" component={ServiceSelectionScreen} />
<Stack.Screen name="ToolsCheck" component={ToolsCheckScreen} />
<Stack.Screen name="OnboardingComplete" component={OnboardingCompleteScreen} />
```

### Conditional Navigation:
```typescript
// In AppNavigator or initial route logic
if (user && role === 'worker' && !isOnboardingComplete) {
  // Route based on onboardingStep
  switch (onboardingStep) {
    case 'basic_info':
      return <ServiceSelectionScreen />;
    case 'services':
      return <ToolsCheckScreen />;
    case 'tools':
      return <OnboardingCompleteScreen />;
    default:
      return <WorkerNavigator />;
  }
}
```

---

## 8. SERVICE INFO SCREENS

### File: `src/screens/worker/ServiceInfoScreen.tsx` (New file)

### Purpose:
Detailed information about each service category

### Content Structure:
```typescript
const SERVICE_INFO = {
  'Moving Help': {
    title: 'Moving Help',
    description: 'Help customers move furniture and boxes between locations.',
    requirements: [
      'Ability to lift 50+ lbs regularly',
      'Good physical fitness',
      'Careful handling of belongings',
    ],
    whatToExpect: [
      'Loading/unloading trucks',
      'Carrying furniture up/down stairs',
      'Moving boxes and heavy items',
      'Potentially long hours on feet',
    ],
    earnings: '$20/hr base, $22/hr with tools',
    tips: [
      'Wear comfortable, closed-toe shoes',
      'Bring work gloves',
      'Stay hydrated',
    ],
  },
  // ... similar for all services
};
```

### UI:
- Full-screen modal or new screen
- Clean, readable layout
- Back button to return to selection

---

## 9. BACKWARD COMPATIBILITY

### For Existing Workers:
When existing worker logs in with old data:
```typescript
// In AuthContext or a migration utility
function migrateWorkerData(worker: any): Worker {
  return {
    ...worker,
    // Add defaults for new fields
    onboardingComplete: true, // Existing workers are "complete"
    onboardingStep: 'complete',
    serviceCategories: {
      standardLabour: worker.workType?.filter(t =>
        ['Moving help', 'Landscaping', 'Packing', 'General Labour'].includes(t)
      ) || [],
      skilledLabour: worker.workType?.filter(t =>
        ['Furniture Assembly', 'Handyman'].includes(t)
      ) || [],
      hospitality: [],
      quickGigz: [],
    },
    tools: worker.tools || {
      hasBasicKit: false,
      hasHandyKit: false,
      verificationStatus: 'none',
    },
    certifications: worker.certifications || {
      smartServe: { status: 'none' },
      forklift: { status: 'none' },
      barReady: { examPassed: false, attempts: 0 },
    },
    tier: calculateTier(worker), // Calculate from existing data
    badges: calculateBadges(worker),
  };
}
```

---

## 10. IMPLEMENTATION CHECKLIST

- [ ] Update types/index.ts with new Worker fields
- [ ] Modify AuthScreen.tsx for multi-step signup
- [ ] Create ServiceSelectionScreen.tsx
- [ ] Create ToolsCheckScreen.tsx
- [ ] Create OnboardingCompleteScreen.tsx
- [ ] Create ServiceInfoScreen.tsx
- [ ] Update AuthContext.tsx for onboarding state
- [ ] Update WorkerNavigator.tsx with new screens
- [ ] Add migration logic for existing workers
- [ ] Test full signup flow
- [ ] Test existing worker login (backward compatibility)

---

## NEXT: Proceed to TheBigOne_Part3_GigzLabsVerification.md
