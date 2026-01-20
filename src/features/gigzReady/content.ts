/**
 * Gigz Ready Course Content
 * Native React Native implementation
 */

import { CourseStep, ExamQuestion } from './types';

/**
 * READY COURSE STEPS (16 steps, expandable to 30)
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
    body: 'Tap on safety hazards in this workspace.',
    tapScene: 'hazard1',
    hotspots: [
      { x: 30, y: 75, safe: false, label: 'Wet floor - Slip hazard!' },
      { x: 78, y: 35, safe: false, label: 'Exposed electrical wires' },
      { x: 22, y: 60, safe: true, label: 'Safe - Just equipment' },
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
  {
    id: 'S6',
    type: 'info',
    screen: 'communication',
    title: 'Clear Communication',
    body: 'Keep customers informed throughout the job. Update them on progress and any issues.',
    visual: 'communication',
    xp: 5,
  },
  {
    id: 'S7',
    type: 'quiz',
    screen: 'communication',
    title: 'Communication Check',
    question: 'A customer asks for your personal phone number. What should you do?',
    options: [
      'Give it to them for easier contact',
      'Politely explain all communication stays in the app',
      'Give a fake number',
      'Ignore the request',
    ],
    correctIndex: 1,
    explanation: 'All communication should stay within the Gigz platform for security and accountability.',
    xp: 5,
  },
  {
    id: 'S8',
    type: 'info',
    screen: 'professionalism',
    title: 'Professional Standards',
    body: 'Arrive on time, dress appropriately, and maintain a courteous attitude. Your reputation matters.',
    visual: 'professionalism',
    xp: 5,
  },
  {
    id: 'S9',
    type: 'quiz',
    screen: 'professionalism',
    title: 'Professionalism Quiz',
    question: 'You finish a job early. What should you do?',
    options: [
      'Leave immediately',
      'Ask if there\'s anything else they need help with',
      'Wait around until the scheduled time',
      'Request a bigger tip',
    ],
    correctIndex: 1,
    explanation: 'Great service means going the extra mile. Ask if they need anything else before leaving.',
    xp: 5,
  },
  {
    id: 'S10',
    type: 'info',
    screen: 'integrity',
    title: 'Integrity Matters',
    body: 'Always be honest. Report damages, work through the app, and never take shortcuts that compromise trust.',
    visual: 'integrity',
    xp: 5,
  },
  {
    id: 'S11',
    type: 'quiz',
    screen: 'integrity',
    title: 'Integrity Check',
    question: 'While working, you accidentally damage a customer\'s item. What do you do?',
    options: [
      'Hide it and hope they don\'t notice',
      'Immediately inform the customer and report it',
      'Fix it yourself without telling them',
      'Blame it on previous damage',
    ],
    correctIndex: 1,
    explanation: 'Honesty builds trust. Always report damages immediately through proper channels.',
    xp: 5,
  },
  {
    id: 'S12',
    type: 'info',
    screen: 'quality',
    title: 'Quality Work',
    body: 'Take pride in your work. Do the job right the first time, and leave the workspace clean.',
    visual: 'quality',
    xp: 5,
  },
  {
    id: 'S13',
    type: 'quiz',
    screen: 'quality',
    title: 'Quality Quiz',
    question: 'The customer changes the job scope mid-job, adding 2 hours of work. What should you do?',
    options: [
      'Just do the extra work',
      'Politely explain it needs to be updated in the app',
      'Refuse to do any extra work',
      'Do it for cash payment',
    ],
    correctIndex: 1,
    explanation: 'All job changes must go through the app to ensure fair payment and protection.',
    xp: 5,
  },
  {
    id: 'S14',
    type: 'info',
    screen: 'customer-service',
    title: 'Customer Service Excellence',
    body: 'Great service creates repeat customers and 5-star reviews. Be courteous, responsive, and helpful.',
    visual: 'service',
    xp: 5,
  },
  {
    id: 'S15',
    type: 'info',
    screen: 'complete',
    title: 'Course Complete',
    body: 'Nice work! You\'ve finished the Ready Course. You can now attempt the Certification Exam.',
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
      'Move it quickly to finish',
      'Refuse and explain safety concerns',
      'Ask the customer to help',
    ],
    correctIndex: 2,
    safetyRelated: true,
    criticalFail: false,
  },
  {
    id: 'Q2',
    prompt: 'You notice exposed electrical wiring in the work area. What do you do?',
    options: [
      'Work around it carefully',
      'Cover it with tape',
      'Alert the customer and stop work in that area',
      'Ignore it if not directly in your path',
    ],
    correctIndex: 2,
    safetyRelated: true,
    criticalFail: true, // Critical safety issue
  },
  {
    id: 'Q3',
    prompt: 'The customer offers you a large cash tip to skip the app payment. You should:',
    options: [
      'Politely decline and explain all payments go through the app',
      'Accept the cash tip',
      'Split payment: half app, half cash',
      'Accept but report it later',
    ],
    correctIndex: 0,
    safetyRelated: false,
    criticalFail: true, // Integrity violation
  },
  {
    id: 'Q4',
    prompt: 'Best way to handle a heavy box?',
    options: [
      'Twist while lifting',
      'Bend at waist, lift with back',
      'Lift as fast as possible',
      'Bend at knees, lift with legs',
    ],
    correctIndex: 3,
    safetyRelated: true,
  },
  {
    id: 'Q5',
    prompt: 'Customer changes job scope mid-job, adding 2 hours of work. You should:',
    options: [
      'Refuse to do any extra work',
      'Just do the extra work',
      'Politely explain it needs to be updated in the app',
      'Do it for cash payment',
    ],
    correctIndex: 2,
  },
  {
    id: 'Q6',
    prompt: 'You arrive and the job is much bigger than described. What do you do?',
    options: [
      'Demand more money upfront',
      'Do as much as you can in the time',
      'Contact support and the customer to adjust the job',
      'Leave immediately',
    ],
    correctIndex: 2,
  },
  {
    id: 'Q7',
    prompt: 'While working, you accidentally damage a customer\'s item. You should:',
    options: [
      'Blame it on previous damage',
      'Immediately inform the customer and report it',
      'Hide it and hope they don\'t notice',
      'Fix it yourself without telling them',
    ],
    correctIndex: 1,
    criticalFail: true, // Honesty critical
  },
  {
    id: 'Q8',
    prompt: 'What should you wear to a moving job?',
    options: [
      'Closed-toe shoes, work gloves, and appropriate clothing',
      'Whatever is most comfortable',
      'Your best clothes to look professional',
      'Sandals for better grip',
    ],
    correctIndex: 0,
    safetyRelated: true,
  },
  {
    id: 'Q9',
    prompt: 'Customer asks for your personal phone number. You should:',
    options: [
      'Give a fake number',
      'Give it to them',
      'Politely explain all communication stays in the app',
      'Say you don\'t have a phone',
    ],
    correctIndex: 2,
  },
  {
    id: 'Q10',
    prompt: 'You finish early. The customer is pleased. You should:',
    options: [
      'Request a bigger tip',
      'Wait around until the scheduled end time',
      'Leave immediately',
      'Ask if there\'s anything else they need help with',
    ],
    correctIndex: 3,
  },
  {
    id: 'Q11',
    prompt: 'You\'re feeling unwell during a job. You should:',
    options: [
      'Inform the customer and safely stop if needed',
      'Finish quickly and leave',
      'Power through it',
      'Take frequent breaks without telling them',
    ],
    correctIndex: 0,
    safetyRelated: true,
  },
  {
    id: 'Q12',
    prompt: 'Customer asks you to do something outside your work type (e.g., electrical work). You should:',
    options: [
      'Do it but warn them you\'re not trained',
      'Try your best',
      'Charge extra and do it',
      'Politely decline and suggest they book the appropriate service',
    ],
    correctIndex: 3,
    safetyRelated: true,
  },
  {
    id: 'Q13',
    prompt: 'What\'s the most important thing on every job?',
    options: [
      'Making extra money',
      'Getting a 5-star review',
      'Safety and professionalism',
      'Finishing fast',
    ],
    correctIndex: 2,
    safetyRelated: true,
  },
];
