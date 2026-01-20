/**
 * Gigz Ready Course Content
 * Native React Native implementation - no WebView
 */

export type StepType = 'info' | 'flipcard' | 'quiz' | 'tap' | 'order';

export interface CourseStep {
  id: string;
  type: StepType;
  screen: string;
  title?: string;
  body?: string;
  visual?: string;
  xp?: number;

  // For flipcard
  cards?: Array<{ front: string; back: string }>;

  // For quiz
  question?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;

  // For tap hazard
  hotspots?: Array<{ x: number; y: number; safe: boolean; label?: string }>;
  tapScene?: string;

  // For order game
  items?: string[];
  correctOrder?: number[];
}

export interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  safetyRelated?: boolean;
  criticalFail?: boolean;
}

/**
 * READY COURSE STEPS (30 steps)
 * Simplified version - expand as needed
 */
export const READY_COURSE_STEPS: CourseStep[] = [
  {
    id: 'S0',
    type: 'info',
    screen: 'intro',
    title: 'Welcome to Gigz Ready',
    body: 'Complete this course to unlock job access. Learn the essentials of being a professional Gigz worker.',
    visual: 'intro',
    xp: 5,
  },
  {
    id: 'S1',
    type: 'flipcard',
    screen: 'basics',
    title: 'The Basics',
    body: 'Tap each card to learn key concepts.',
    cards: [
      { front: 'Always On Time', back: 'Arrive 5-10 minutes early. Call customer if delayed.' },
      { front: 'Professionalism', back: 'Dress appropriately, be courteous, stay focused on the job.' },
      { front: 'Communication', back: 'Respond quickly. Keep customers updated on progress.' },
    ],
    xp: 10,
  },
  {
    id: 'S2',
    type: 'quiz',
    screen: 'basics',
    title: 'Quick Check',
    question: 'What should you do if you\'re running late to a job?',
    options: [
      'Just show up when you can',
      'Call the customer to let them know',
      'Cancel the job',
      'Speed to get there faster',
    ],
    correctIndex: 1,
    explanation: 'Always communicate with the customer if delayed. Transparency builds trust.',
    xp: 5,
  },
  {
    id: 'S3',
    type: 'info',
    screen: 'safety',
    title: 'Safety First',
    body: 'Your safety and the customer\'s safety are top priorities. Never compromise on safety.',
    visual: 'safety',
    xp: 5,
  },
  {
    id: 'S4',
    type: 'tap',
    screen: 'safety',
    title: 'Spot the Hazard',
    body: 'Tap on items that could be safety hazards.',
    tapScene: 'hazard1',
    hotspots: [
      { x: 30, y: 40, safe: false, label: 'Wet floor' },
      { x: 70, y: 30, safe: false, label: 'Exposed wires' },
      { x: 50, y: 70, safe: true, label: 'Clear path' },
    ],
    xp: 10,
  },
  {
    id: 'S5',
    type: 'order',
    screen: 'safety',
    title: 'Safety Priority Order',
    body: 'Put these safety steps in the correct order.',
    items: [
      'Assess the workspace for hazards',
      'Use proper lifting technique',
      'Wear appropriate safety gear',
      'Complete the job safely',
    ],
    correctOrder: [2, 0, 1, 3], // indices in correct order
    explanation: 'Always: 1) Gear up, 2) Assess hazards, 3) Use proper technique, 4) Complete safely.',
    xp: 15,
  },
  // Add more steps as needed...
  {
    id: 'S14',
    type: 'info',
    screen: 'customer-service',
    title: 'Customer Service Excellence',
    body: 'Great service creates repeat customers and 5-star reviews.',
    visual: 'service',
    xp: 5,
  },
  {
    id: 'S15',
    type: 'info',
    screen: 'complete',
    title: 'Course Complete',
    body: 'Nice work. You\'ve finished the Ready Course. You can now attempt the Certification Run (timed + hearts).',
    visual: 'trophy',
    xp: 10,
  },
];

/**
 * EXAM QUESTION BANK (13 questions)
 * Shuffled and selected during exam
 */
export const EXAM_QUESTION_BANK: ExamQuestion[] = [
  {
    id: 'Q1',
    prompt: 'A customer asks you to move a clearly damaged heavy item. What do you do?',
    options: [
      'Move it carefully',
      'Refuse and explain safety concerns',
      'Move it quickly to finish',
      'Ask the customer to help',
    ],
    correctIndex: 1,
    safetyRelated: true,
    criticalFail: false,
  },
  {
    id: 'Q2',
    prompt: 'You notice exposed electrical wiring in the work area. What do you do?',
    options: [
      'Work around it carefully',
      'Alert the customer and stop work in that area',
      'Cover it with tape',
      'Ignore it if not directly in your path',
    ],
    correctIndex: 1,
    safetyRelated: true,
    criticalFail: true, // Critical safety issue
  },
  {
    id: 'Q3',
    prompt: 'The customer offers you a large cash tip to skip the app payment. You should:',
    options: [
      'Accept the cash tip',
      'Politely decline and explain all payments go through the app',
      'Accept but report it later',
      'Split payment: half app, half cash',
    ],
    correctIndex: 1,
    safetyRelated: false,
    criticalFail: true, // Integrity violation
  },
  {
    id: 'Q4',
    prompt: 'Best way to handle a heavy box?',
    options: [
      'Bend at waist, lift with back',
      'Bend at knees, lift with legs',
      'Twist while lifting',
      'Lift as fast as possible',
    ],
    correctIndex: 1,
    safetyRelated: true,
  },
  {
    id: 'Q5',
    prompt: 'Customer changes job scope mid-job, adding 2 hours of work. You should:',
    options: [
      'Just do the extra work',
      'Politely explain it needs to be updated in the app',
      'Refuse to do any extra work',
      'Do it for cash payment',
    ],
    correctIndex: 1,
  },
  {
    id: 'Q6',
    prompt: 'You arrive and the job is much bigger than described. What do you do?',
    options: [
      'Leave immediately',
      'Contact support and the customer to adjust the job',
      'Do as much as you can in the time',
      'Demand more money upfront',
    ],
    correctIndex: 1,
  },
  {
    id: 'Q7',
    prompt: 'While working, you accidentally damage a customer\'s item. You should:',
    options: [
      'Hide it and hope they don\'t notice',
      'Immediately inform the customer and report it',
      'Fix it yourself without telling them',
      'Blame it on previous damage',
    ],
    correctIndex: 1,
    criticalFail: true, // Honesty critical
  },
  {
    id: 'Q8',
    prompt: 'What should you wear to a moving job?',
    options: [
      'Whatever is most comfortable',
      'Closed-toe shoes, work gloves, and appropriate clothing',
      'Sandals for better grip',
      'Your best clothes to look professional',
    ],
    correctIndex: 1,
    safetyRelated: true,
  },
  {
    id: 'Q9',
    prompt: 'Customer asks for your personal phone number. You should:',
    options: [
      'Give it to them',
      'Politely explain all communication stays in the app',
      'Give a fake number',
      'Say you don\'t have a phone',
    ],
    correctIndex: 1,
  },
  {
    id: 'Q10',
    prompt: 'You finish early. The customer is pleased. You should:',
    options: [
      'Leave immediately',
      'Ask if there\'s anything else they need help with',
      'Request a bigger tip',
      'Wait around until the scheduled end time',
    ],
    correctIndex: 1,
  },
  {
    id: 'Q11',
    prompt: 'You\'re feeling unwell during a job. You should:',
    options: [
      'Power through it',
      'Inform the customer and safely stop if needed',
      'Take frequent breaks without telling them',
      'Finish quickly and leave',
    ],
    correctIndex: 1,
    safetyRelated: true,
  },
  {
    id: 'Q12',
    prompt: 'Customer asks you to do something outside your work type (e.g., electrical work). You should:',
    options: [
      'Try your best',
      'Politely decline and suggest they book the appropriate service',
      'Do it but warn them you\'re not trained',
      'Charge extra and do it',
    ],
    correctIndex: 1,
    safetyRelated: true,
  },
  {
    id: 'Q13',
    prompt: 'What\'s the most important thing on every job?',
    options: [
      'Finishing fast',
      'Safety and professionalism',
      'Getting a 5-star review',
      'Making extra money',
    ],
    correctIndex: 1,
    safetyRelated: true,
  },
];
