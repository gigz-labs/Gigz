# TheBigOne - Master Execution Index

## HOW TO USE THIS DOCUMENT

When you say **"Read TheBigOne and execute it"**, I will:

1. Read this index file first
2. Execute each part in order
3. Commit after each major phase
4. Report progress after each part

---

## EXECUTION ORDER

| Part | File | Focus Area | Est. Changes |
|------|------|------------|--------------|
| **1** | `TheBigOne_Part1_Overview.md` | Data models, types, tier system | Foundation |
| **2** | `TheBigOne_Part2_WorkerSignup.md` | Multi-step signup, service selection | 6 new screens |
| **3** | `TheBigOne_Part3_GigzLabsVerification.md` | Tools, SmartServe, Forklift cards | 9 new files |
| **4** | `TheBigOne_Part4_CustomerBooking.md` | Booking flow, matching algorithm | Major updates |
| **5** | `TheBigOne_Part5_PricingAndUI.md` | Pricing engine, UI polish, integration | Final polish |

---

## QUICK SUMMARY

### What We're Building:

1. **10-Tier Worker System** - Classifies workers by skills, tools, and certifications
2. **Expanded Services** - 12 service types across 4 categories
3. **Tool Verification** - Basic GigzKit ($2/hr bonus) and Handy GigzKit
4. **Certificate Uploads** - SmartServe, Forklift with admin review
5. **New Pricing** - $20-25/hr base + tools bonus + overtime (1.5x after 8hrs)
6. **Better Matching** - Workers matched by tier/qualifications
7. **Modern UI** - Clean, frictionless booking experience

### Service Categories:

| Category | Services | Base Rate |
|----------|----------|-----------|
| Standard | Moving, Landscaping, Packing, General Labour | $20/hr |
| Skilled | Furniture Assembly, Handyman, Forklift | $22-25/hr |
| Hospitality | Waitstaff, Bartender | $21-24/hr |
| Quick Gigz | Dog Walker, Snow Shoveller, Lawn Mower | $20/hr |

### Pricing Formula:
```
Base Rate × Hours + Tools Bonus ($2/hr) + Overtime (1.5x after 8hrs)
+ Service Fee (15%) + Booking Fee ($5) + Tax (13%)
= Total
```

---

## PRE-EXECUTION CHECKLIST

Before executing, ensure:
- [ ] App currently runs without errors
- [ ] Firebase console accessible
- [ ] Git repository initialized (for rollback)
- [ ] Tool example photo exists at `assets/Images/toolExamplePhoto.jpeg`

---

## EXECUTION PHASES

### Phase 1: Foundation (~30% of work)
- Create type definitions
- Update pricing service
- Create tier calculation service
- Update Firestore rules

### Phase 2: Worker Flow (~25% of work)
- Multi-step signup screens
- Service selection UI
- Tools check screen
- Navigation updates

### Phase 3: GigzLabs (~20% of work)
- Tools verification card + flow
- SmartServe verification
- Forklift verification
- BarReady course (optional, can defer)

### Phase 4: Customer Flow (~15% of work)
- Updated booking UI
- Service search
- Tools requirement step
- Worker count selection

### Phase 5: Integration (~10% of work)
- Update matching algorithm
- Test all flows
- UI polish
- Data migration

---

## SAFETY MEASURES

1. **Git commits** after each phase
2. **Backward compatible** data migrations
3. **No breaking changes** to existing functionality
4. **Incremental testing** at each step

---

## FILES REFERENCE

### New Files to Create: 31
### Files to Modify: 12
### Total Estimated: 43 files

See Part 5 for complete file list.

---

## READY TO EXECUTE

Say: **"Read TheBigOne and execute it"** to begin.

Or specify a part: **"Execute TheBigOne Part 2"** to start from a specific section.
