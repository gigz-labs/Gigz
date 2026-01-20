// ═══════════════════════════════════════════════════════════════
// SERVICE TYPES & CATEGORIES
// ═══════════════════════════════════════════════════════════════

// Legacy work type (kept for backward compatibility)
export type WorkType = 'Moving help' | 'General Labour';

// New expanded service types
export type ServiceCategory = 'standard' | 'skilled' | 'hospitality' | 'quickGigz';

export type StandardService = 'Moving Help' | 'Landscaping' | 'Packing' | 'General Labour';
export type SkilledService = 'Furniture Assembly' | 'Handyman' | 'Forklift Driver';
export type HospitalityService = 'Waitstaff' | 'Bartender';
export type QuickGigzService = 'Dog Walker' | 'Snow Shoveller' | 'Lawn Mower';

export type ServiceType = StandardService | SkilledService | HospitalityService | QuickGigzService;

// Service category mappings
export const SERVICE_CATEGORIES: Record<ServiceCategory, ServiceType[]> = {
  standard: ['Moving Help', 'Landscaping', 'Packing', 'General Labour'],
  skilled: ['Furniture Assembly', 'Handyman', 'Forklift Driver'],
  hospitality: ['Waitstaff', 'Bartender'],
  quickGigz: ['Dog Walker', 'Snow Shoveller', 'Lawn Mower'],
};

// Get category for a service type
export function getServiceCategory(serviceType: ServiceType): ServiceCategory {
  for (const [category, services] of Object.entries(SERVICE_CATEGORIES)) {
    if (services.includes(serviceType)) {
      return category as ServiceCategory;
    }
  }
  return 'standard';
}

// ═══════════════════════════════════════════════════════════════
// TIER SYSTEM
// ═══════════════════════════════════════════════════════════════

export type WorkerTier = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Tier definitions (for reference):
// 0: Not certified (can't work)
// 1: GigzReady certified, Standard jobs only
// 2: Tier 1 + Basic Tools
// 3: Tier 1 + Skilled Labour
// 4: Tier 3 + Basic Tools
// 5: Tier 4 + Handy Tools
// 6: Has Certificate (SmartServe/Forklift)
// 7: Tier 2 + Certificate
// 8: Tier 3 + Certificate
// 9: Tier 4 + Certificate
// 10: Tier 5 + Certificate

// ═══════════════════════════════════════════════════════════════
// TOOL TYPES
// ═══════════════════════════════════════════════════════════════

export type ToolKitLevel = 'none' | 'basic' | 'handy';

export const BASIC_GIGZKIT_TOOLS = [
  'Drill/Driver + Battery + Charger',
  'Essential Bits (Philips 1-3, Robertson 1-3, Flathead 1-3, T10-T25, Hex)',
  'Allen Keys (Assorted)',
  'Pliers/Channel Locks',
  'Hammer',
];

export const HANDY_GIGZKIT_ADDITIONAL = [
  'Measuring Tape',
  'Leveler',
  'Voltage Tester',
  'Stud Finder',
];

export const HANDY_GIGZKIT_TOOLS = [...BASIC_GIGZKIT_TOOLS, ...HANDY_GIGZKIT_ADDITIONAL];

export interface ToolsData {
  hasBasicKit: boolean;
  hasHandyKit: boolean;
  verificationStatus: 'none' | 'pending' | 'approved' | 'rejected';
  verificationSubmittedAt?: number;
  verificationReviewedAt?: number;
  rejectionReason?: string;
  toolsList?: string[];
  toolsPhotoUrls?: string[];
}

// ═══════════════════════════════════════════════════════════════
// CERTIFICATION TYPES
// ═══════════════════════════════════════════════════════════════

export interface CertificationStatus {
  status: 'none' | 'pending' | 'approved' | 'rejected';
  submittedAt?: number;
  reviewedAt?: number;
  rejectionReason?: string;
  documentUrl?: string;
  expiryDate?: number;
}

export interface BarReadyData {
  examPassed: boolean;
  passedAt?: number;
  attempts: number;
  lastScore?: number;
}

export interface CertificationsData {
  smartServe: CertificationStatus;
  forklift: CertificationStatus;
  barReady: BarReadyData;
}

// ═══════════════════════════════════════════════════════════════
// SERVICE CATEGORIES FOR WORKER
// ═══════════════════════════════════════════════════════════════

export interface WorkerServiceCategories {
  standardLabour: StandardService[];
  skilledLabour: SkilledService[];
  hospitality: HospitalityService[];
  quickGigz: QuickGigzService[];
}

// ═══════════════════════════════════════════════════════════════
// VERIFICATION SUBMISSION
// ═══════════════════════════════════════════════════════════════

export type VerificationType = 'tools' | 'smartServe' | 'forklift';

export interface VerificationSubmission {
  id: string;
  workerId: string;
  workerName: string;
  workerEmail: string;
  type: VerificationType;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: number;
  reviewedAt?: number;
  reviewedBy?: string;

  // For tools verification
  toolsList?: string[];
  toolsPhotoUrls?: string[];
  qualifiesFor?: ToolKitLevel;

  // For certificate verification
  documentUrl?: string;

  // Review result
  rejectionReason?: string;
}

// ═══════════════════════════════════════════════════════════════
// ONBOARDING TYPES
// ═══════════════════════════════════════════════════════════════

export type OnboardingStep = 'basic_info' | 'services' | 'tools' | 'complete';

export type JobStatus =
  | 'requested'
  | 'pending_worker_response'
  | 'accepted'
  | 'en_route'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'cancelled_dispute'
  // GigzPool statuses
  | 'scheduled_open'        // GigzPool job, waiting for worker to confirm
  | 'scheduled_confirmed'   // Worker confirmed, waiting for start time
  | 'scheduled_cancelled';  // Cancelled before start time

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Worker {
  id: string;
  workType: WorkType[]; // Legacy - kept for backward compatibility
  jobExperiencesInformation?: string;
  location: Location;
  phoneNumber: string;
  email: string;
  name: string;
  available: boolean;
  dailyEarnings?: number;
  lastEarningsReset?: number; // timestamp of last reset
  totalEarnings?: number;
  profilePicture?: string; // URL to profile picture
  rating?: number; // Rating out of 5
  totalRatings?: number; // Number of ratings received
  bio?: string; // Worker bio/description
  createdAt?: number; // timestamp when worker joined
  jobsCompleted?: number; // Number of completed jobs

  // ===== NEW: Onboarding Status =====
  firstName?: string;
  lastName?: string;
  middleName?: string;
  onboardingComplete?: boolean;
  onboardingStep?: OnboardingStep;

  // ===== NEW: Service Categories (replaces workType for new workers) =====
  serviceCategories?: WorkerServiceCategories;

  // ===== NEW: Tool Verification =====
  tools?: ToolsData;

  // ===== NEW: Certifications =====
  certifications?: CertificationsData;

  // ===== NEW: Tier & Badges =====
  tier?: WorkerTier;
  badges?: string[]; // ['gigzReady', 'basicTools', 'handyTools', 'smartServe', 'forklift', 'barReady', 'handyGigz']

  // ===== GigzPool-specific fields =====

  // Availability preferences (for filtering browseable jobs)
  preferredDays?: number[]; // 0=Sunday, 1=Monday, ..., 6=Saturday
  preferredStartHour?: number; // 0-23 (e.g., 9 for 9am)
  preferredEndHour?: number; // 0-23 (e.g., 17 for 5pm)
  maxDistanceKm?: number; // max distance willing to travel (default: 50km)

  // Cancellation tracking
  gigzPoolCancellationCount?: number; // times worker cancelled scheduled jobs
  gigzPoolNoShowCount?: number; // times worker didn't show up
  suspendedUntil?: number; // timestamp - can't confirm jobs until this date

  // Gigz Ready Assignment
  gigzReady?: GigzReadyData;

  // Handy Gigz Certification (Furniture Assembly & Handyman)
  handyGigz?: HandyGigzData;
}

export interface GigzReadyData {
  courseCompleted: boolean;
  courseCompletedAt?: number;
  courseXP?: number;
  exam: GigzReadyExam;
}

export interface GigzReadyExam {
  attempts: number;
  lastResult: 'passed' | 'failed' | null;
  lastScore: number | null;
  lastSafetyScore: number | null;
  lastIntegrityScore: number | null;
  passedAt: number | null;
}

export interface HandyGigzData {
  courseCompleted: boolean;
  courseCompletedAt?: number;
  courseXP?: number;
  exam: HandyGigzExam;
}

export interface HandyGigzExam {
  attempts: number;
  lastResult: 'passed' | 'failed' | null;
  lastScore: number | null;
  lastProblemSolvingScore: number | null; // tracks problem-solving question accuracy
  lastSafetyScore: number | null;
  passedAt: number | null;
}

export interface Customer {
  id: string;
  paymentInfo?: string;
  phoneNumber: string;
  email: string;
  name: string;
  profilePicture?: string;
}

export interface Work {
  id: string;
  workerId?: string;
  customerId: string;
  price: number;
  locationOfWork: Location;
  typeOfWork: WorkType; // Legacy
  date: number; // timestamp
  status: JobStatus;
  durationOfWork: number; // hours

  // ===== NEW: Service Type Fields =====
  serviceType?: ServiceType; // New expanded service type
  serviceCategory?: ServiceCategory; // 'standard' | 'skilled' | 'hospitality' | 'quickGigz'
  requiresTools?: boolean; // Does customer need worker with tools?
  toolsRequired?: ToolKitLevel; // 'none' | 'basic' | 'handy'
  workerCount?: number; // How many workers requested (default 1)

  priceBreakdown?: {
    baseHourlyRate: number;
    toolsBonus?: number; // +$2/hr if tools required
    effectiveHourlyRate?: number; // baseHourlyRate + toolsBonus
    regularHours?: number; // Hours at regular rate (up to 8)
    overtimeHours?: number; // Hours at 1.5x rate (after 8)
    regularAmount?: number;
    overtimeAmount?: number;
    base: number;
    serviceFee: number;
    bookingFee: number;
    subTotal: number;
    tax: number;
    total: number;
    perWorkerTotal?: number; // If multiple workers
  };
  estimatedETA?: number; // minutes
  tipAmount?: number; // Tip amount
  rating?: number; // Rating from 1-5
  review?: string; // Written review
  reviewIssues?: string[]; // Selected issues if rating < 5
  caseId?: string; // Reference to support case if issues reported
  completedAt?: number; // timestamp when job was completed
  cancelledAt?: number; // timestamp when job was cancelled
  refundPercentage?: number; // Refund percentage (0, 80, or 100)
  refundAmount?: number; // Actual refund amount
  disputeStatus?: 'pending' | 'under_review' | 'resolved' | 'rejected'; // Dispute status
  disputeReason?: string; // Reason for dispute
  disputeDate?: number; // timestamp when dispute was submitted
  workerMatchedAt?: number; // timestamp when worker was matched to job
  offerExpiresAt?: number; // timestamp when current offer expires (15 seconds from match)
  previouslyOfferedTo?: string[]; // Array of worker IDs who were previously offered this job
  acceptedAt?: number; // timestamp when worker accepted the job
  arrivedAt?: number; // timestamp when worker arrived at job location
  customerApprovedArrival?: boolean; // whether customer approved worker's arrival
  paymentOnHold?: boolean; // whether payment is being held due to dispute
  potentialFraudFlag?: boolean; // flag for suspicious chat messages

  // ===== GigzPool-specific fields (all optional) =====

  // Job type marker
  isGigzPool?: boolean; // true for scheduled jobs, undefined/false for instant
  gigzPoolJobId?: string; // reference to original GigzPool job (usually same as job.id)

  // Scheduling
  scheduledStartAt?: number; // timestamp when job should start
  scheduledEndAt?: number; // calculated: scheduledStartAt + (durationOfWork * 3600000)

  // Location privacy
  broadCity?: string; // e.g., "Toronto, ON" - shown to browsing workers
  exactAddressRevealedAt?: number; // timestamp when address was revealed to worker

  // Worker assignment (GigzPool uses different logic than instant)
  confirmedWorkerId?: string; // single worker who confirmed the job
  maxWorkers?: number; // for future multi-worker jobs (default: 1)

  // Worker browsing
  hiddenByWorkerIds?: string[]; // workers who clicked "Not interested"

  // Customer notes
  customerNotes?: string; // special instructions for scheduled jobs

  // Cancellation tracking
  workerCancelledAt?: number; // timestamp when worker cancelled
}

export interface PriceCalculation {
  baseHourlyRate: number;
  base: number;
  serviceFee: number;
  bookingFee: number;
  subTotal: number;
  tax: number;
  total: number;
}

export interface SupportCase {
  id: string;
  jobId: string;
  workerId: string;
  customerId: string;
  issues: string[];
  severity: 'low' | 'medium' | 'high';
  statement?: string;
  photos?: string[];
  status: 'Under Review' | 'Resolved' | 'Closed';
  createdAt: number;
  resolvedAt?: number;
}

// ===== GigzPool Service Definitions =====

export interface ServiceDefinition {
  id: string;
  name: ServiceType;
  category: ServiceCategory;
  workType: WorkType; // Legacy mapping
  icon: string; // Ionicons name
  description: string;
  longDescription?: string;
  requirements?: string[];
  hourlyRate: number;
  requiresCertification?: ('smartServe' | 'forklift' | 'barReady' | 'handyGigz')[];
  requiresTools?: ToolKitLevel;
}

// Constant list of available services
export const AVAILABLE_SERVICES: ServiceDefinition[] = [
  // ===== STANDARD GENERAL LABOUR ($20/hr) =====
  {
    id: 'moving',
    name: 'Moving Help',
    category: 'standard',
    workType: 'Moving help',
    icon: 'cube-outline',
    description: 'Heavy lifting & moving',
    longDescription: 'Help customers move furniture, boxes, and belongings between locations. May involve loading/unloading trucks and carrying items up/down stairs.',
    requirements: ['Ability to lift 50+ lbs', 'Good physical fitness', 'Careful handling of belongings'],
    hourlyRate: 20
  },
  {
    id: 'landscaping',
    name: 'Landscaping',
    category: 'standard',
    workType: 'General Labour',
    icon: 'leaf-outline',
    description: 'Lawn care & yard work',
    longDescription: 'Outdoor work including lawn mowing, gardening, weeding, planting, and general yard maintenance.',
    requirements: ['Outdoor work in various weather', 'Physical stamina', 'Basic gardening knowledge helpful'],
    hourlyRate: 20
  },
  {
    id: 'packing',
    name: 'Packing',
    category: 'standard',
    workType: 'General Labour',
    icon: 'archive-outline',
    description: 'Packing & organizing',
    longDescription: 'Help customers pack belongings for moves, organize storage, or declutter spaces.',
    requirements: ['Attention to detail', 'Organized approach', 'Careful handling'],
    hourlyRate: 20
  },
  {
    id: 'general',
    name: 'General Labour',
    category: 'standard',
    workType: 'General Labour',
    icon: 'body-outline',
    description: 'Misc. tasks & help',
    longDescription: 'Versatile help for various tasks that don\'t fit other categories. Perfect for odd jobs and miscellaneous work.',
    requirements: ['Flexibility', 'Good communication', 'Willing to learn'],
    hourlyRate: 20
  },

  // ===== SKILLED GENERAL LABOUR ($22-25/hr) =====
  {
    id: 'furniture',
    name: 'Furniture Assembly',
    category: 'skilled',
    workType: 'General Labour',
    icon: 'bed-outline',
    description: 'Build & assemble furniture',
    longDescription: 'Assemble furniture from IKEA, Wayfair, and other retailers. Includes desks, chairs, beds, shelves, and more.',
    requirements: ['Tool proficiency', 'Spatial reasoning', 'Attention to instructions'],
    hourlyRate: 22,
    requiresCertification: ['handyGigz']
  },
  {
    id: 'handyman',
    name: 'Handyman',
    category: 'skilled',
    workType: 'General Labour',
    icon: 'hammer-outline',
    description: 'Repairs & installations',
    longDescription: 'General home repairs, wall mounting, shelf installation, minor fixes, and maintenance tasks.',
    requirements: ['Full tool kit required', 'Repair experience', 'Problem-solving skills'],
    hourlyRate: 22,
    requiresCertification: ['handyGigz'],
    requiresTools: 'handy'
  },
  {
    id: 'forklift',
    name: 'Forklift Driver',
    category: 'skilled',
    workType: 'General Labour',
    icon: 'car-outline',
    description: 'Certified forklift operation',
    longDescription: 'Operate forklifts for warehouse work, loading/unloading, and material handling. Requires valid certification.',
    requirements: ['Valid forklift certification', 'Safety-conscious', 'Warehouse experience'],
    hourlyRate: 25,
    requiresCertification: ['forklift']
  },

  // ===== HOSPITALITY ($21-24/hr) =====
  {
    id: 'waitstaff',
    name: 'Waitstaff',
    category: 'hospitality',
    workType: 'General Labour',
    icon: 'restaurant-outline',
    description: 'Event serving & catering',
    longDescription: 'Serve food and beverages at events, parties, and catering functions. Professional demeanor required.',
    requirements: ['SmartServe certification', 'Professional appearance', 'Customer service skills'],
    hourlyRate: 21,
    requiresCertification: ['smartServe']
  },
  {
    id: 'bartender',
    name: 'Bartender',
    category: 'hospitality',
    workType: 'General Labour',
    icon: 'wine-outline',
    description: 'Bar service & mixology',
    longDescription: 'Mix and serve drinks at events, parties, and bars. Requires SmartServe and mixology knowledge.',
    requirements: ['SmartServe certification', 'BarReady exam passed', 'Mixology knowledge'],
    hourlyRate: 24,
    requiresCertification: ['smartServe', 'barReady']
  },

  // ===== QUICK GIGZ ($20/hr, 1.5hr min) =====
  {
    id: 'dogwalker',
    name: 'Dog Walker',
    category: 'quickGigz',
    workType: 'General Labour',
    icon: 'paw-outline',
    description: 'Pet walking services',
    longDescription: 'Walk dogs and provide basic pet care. Great for animal lovers!',
    requirements: ['Love for animals', 'Reliable', 'Good with pets'],
    hourlyRate: 20
  },
  {
    id: 'snowshovel',
    name: 'Snow Shoveller',
    category: 'quickGigz',
    workType: 'General Labour',
    icon: 'snow-outline',
    description: 'Snow removal',
    longDescription: 'Clear driveways, walkways, and paths of snow and ice during winter months.',
    requirements: ['Physical fitness', 'Work in cold weather', 'Reliable'],
    hourlyRate: 20
  },
  {
    id: 'lawnmower',
    name: 'Lawn Mower',
    category: 'quickGigz',
    workType: 'General Labour',
    icon: 'flower-outline',
    description: 'Lawn mowing service',
    longDescription: 'Quick lawn mowing and basic grass cutting services for residential properties.',
    requirements: ['Can operate lawn mower', 'Attention to detail', 'Outdoor work'],
    hourlyRate: 20
  },
];
