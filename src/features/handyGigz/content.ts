/**
 * Handy Gigz Course Content & Exam Questions
 * Focused on testing problem-solving, spatial reasoning, tool knowledge,
 * and practical skills for furniture assembly and handyman work.
 */

import { CourseStep, ExamQuestion } from './types';

export const HANDY_COURSE_STEPS: CourseStep[] = [
  // ===== WELCOME =====
  {
    id: 'welcome',
    type: 'info',
    screen: 'Welcome',
    title: 'Welcome to Handy Gigz',
    body: 'This certification prepares you for Furniture Assembly and Handyman jobs. You\'ll learn essential tool knowledge, problem-solving techniques, safety protocols, and professional standards.\n\nThese jobs require critical thinking and attention to detail. Complete the course and pass the exam to unlock these job types.',
    visual: 'construct',
    xp: 5,
  },

  // ===== TOOL MASTERY =====
  {
    id: 'tools-intro',
    type: 'info',
    screen: 'Tool Mastery',
    title: 'Know Your Tools',
    body: 'A skilled handyman knows their tools inside and out. Understanding which tool to use for each situation is the foundation of quality work.\n\nLet\'s review the essential tools you\'ll encounter on the job.',
    visual: 'hammer',
    xp: 5,
  },
  {
    id: 'tools-flipcards',
    type: 'flipcard',
    screen: 'Tool Knowledge',
    title: 'Essential Tool Guide',
    body: 'Tap each card to learn about these essential tools. Flip all cards to continue.',
    cards: [
      {
        front: 'Phillips Screwdriver',
        back: 'Cross-shaped tip (+). Used for most furniture assembly screws. Match size to screw head to avoid stripping.'
      },
      {
        front: 'Flathead Screwdriver',
        back: 'Flat blade tip (-). Used for slotted screws, prying, and as a makeshift lever. Less common in modern furniture.'
      },
      {
        front: 'Allen Key (Hex Key)',
        back: 'L-shaped hexagonal tool. Standard for IKEA and flat-pack furniture. Usually included with furniture kits.'
      },
      {
        front: 'Adjustable Wrench',
        back: 'Jaw width adjusts to fit various bolt sizes. Turn bolt counter-clockwise to loosen, clockwise to tighten.'
      },
      {
        front: 'Level',
        back: 'Bubble indicates when surface is perfectly horizontal or vertical. Essential for hanging items and shelf installation.'
      },
      {
        front: 'Tape Measure',
        back: 'Measure twice, cut once. Hook end should have slight play for accurate inside and outside measurements.'
      },
      {
        front: 'Stud Finder',
        back: 'Locates wooden studs behind drywall. Essential for mounting heavy items. Wall anchors alone can\'t support heavy loads.'
      },
      {
        front: 'Power Drill',
        back: 'Torque setting controls power. Low for screws (prevents stripping), high for drilling. Always start slow.'
      },
    ],
    xp: 15,
  },
  {
    id: 'tools-quiz',
    type: 'quiz',
    screen: 'Tool Knowledge Check',
    question: 'A customer needs a heavy 50lb TV mounted on drywall. Which tool is ESSENTIAL before mounting?',
    options: [
      'Tape measure',
      'Stud finder',
      'Level',
      'Power drill'
    ],
    correctIndex: 1,
    explanation: 'A stud finder is essential for heavy mounts. Drywall alone cannot support 50lbs - you must locate studs for secure mounting. Using only wall anchors for this weight could cause the TV to fall.',
    xp: 10,
  },

  // ===== SPATIAL REASONING =====
  {
    id: 'spatial-intro',
    type: 'info',
    screen: 'Spatial Reasoning',
    title: 'Reading Assembly Instructions',
    body: 'Furniture assembly requires translating 2D diagrams into 3D reality. You\'ll often work with:\n\n• Exploded view diagrams\n• Part identification charts\n• Step-by-step illustrations\n\nDeveloping spatial reasoning helps you visualize the end result and catch mistakes before they happen.',
    visual: 'cube',
    xp: 5,
  },
  {
    id: 'spatial-quiz-1',
    type: 'quiz',
    screen: 'Spatial Reasoning',
    question: 'You\'re assembling a bookshelf. The instructions show Step 5 attaching side panel "A" with the pre-drilled holes facing INWARD. You realize you attached it in Step 3 with holes facing outward. What should you do?',
    options: [
      'Continue anyway - it will probably work',
      'Disassemble back to Step 3 and correct the orientation',
      'Drill new holes on the correct side',
      'Call the customer to ask what they prefer'
    ],
    correctIndex: 1,
    explanation: 'Always disassemble and correct. Continuing with incorrect orientation will cause problems with subsequent steps. Drilling new holes damages the furniture. This is why reading ahead matters.',
    xp: 10,
  },
  {
    id: 'assembly-order',
    type: 'order',
    screen: 'Assembly Sequence',
    title: 'Proper Assembly Order',
    body: 'Drag these steps into the correct order for assembling a typical flat-pack dresser.',
    items: [
      'Attach back panel to frame',
      'Connect side panels to bottom panel',
      'Install drawer slides on side panels',
      'Unpack and verify all parts against inventory',
      'Insert drawers and test slides',
      'Attach top panel'
    ],
    correctOrder: [3, 1, 2, 5, 0, 4], // Unpack → Sides to bottom → Slides → Top → Back → Drawers
    manual: {
      title: 'Assembly Instructions',
      productName: 'KALLAX 6-Drawer Dresser',
      steps: [
        {
          stepNumber: 1,
          instruction: 'Unpack all parts and hardware. Lay out components and cross-reference with the parts list. Report any missing or damaged pieces before beginning assembly.',
          icon: 'list-outline',
        },
        {
          stepNumber: 2,
          instruction: 'Position the bottom panel on a clean, flat surface. Insert cam lock screws into pre-drilled holes on the bottom panel. Attach both side panels to the bottom panel using the cam locks - turn clockwise to tighten.',
          icon: 'layers-outline',
        },
        {
          stepNumber: 3,
          instruction: 'While the frame is still open and accessible, install the drawer slides on the inside of both side panels. Align slides with pre-marked positions and secure with provided screws. Ensure slides are level.',
          icon: 'git-compare-outline',
        },
        {
          stepNumber: 4,
          instruction: 'Place the top panel onto the frame. Align all cam lock fittings and dowel holes. Insert dowels first, then engage cam locks. Tighten all cam locks by turning clockwise.',
          icon: 'arrow-up-outline',
        },
        {
          stepNumber: 5,
          instruction: 'Carefully flip the dresser face-down onto a soft surface. Position the back panel (thin hardboard) over the frame. Secure using provided nails or staples, spacing evenly around all edges approximately 10cm apart.',
          icon: 'tablet-landscape-outline',
        },
        {
          stepNumber: 6,
          instruction: 'Stand dresser upright. Slide each drawer onto its corresponding slides until you hear a click. Test each drawer for smooth operation. Adjust slides if drawers stick or are uneven.',
          icon: 'checkbox-outline',
        },
      ],
      tips: [
        'Install drawer slides BEFORE attaching the top - much easier access!',
        'The back panel provides structural rigidity - never skip this step.',
        'Use a soft blanket or cardboard when flipping to prevent scratches.',
        'If a cam lock won\'t tighten, check that the screw is fully inserted into the adjacent panel.',
        'For wall safety, always use the included tip-over restraint kit.',
      ],
    },
    xp: 15,
  },

  // ===== PROBLEM DIAGNOSIS =====
  {
    id: 'diagnosis-intro',
    type: 'info',
    screen: 'Problem Solving',
    title: 'Diagnosing Issues',
    body: 'Handyman work often involves troubleshooting. A systematic approach helps you identify root causes:\n\n1. Observe the symptoms\n2. Check the obvious first\n3. Isolate the problem\n4. Test your hypothesis\n5. Implement the fix\n\nNever guess - methodical diagnosis saves time and prevents additional damage.',
    visual: 'search',
    xp: 5,
  },
  {
    id: 'diagnosis-quiz-1',
    type: 'quiz',
    screen: 'Problem Solving',
    question: 'A drawer won\'t close fully. It stops about 2 inches from the front. What should you check FIRST?',
    options: [
      'Replace the drawer slides',
      'Check if something is blocking the back of the drawer',
      'Sand down the drawer sides',
      'Loosen the slide mounting screws'
    ],
    correctIndex: 1,
    explanation: 'Always check the obvious first. An obstruction at the back is the most common cause and easiest to fix. Replacing slides or sanding are aggressive solutions for a potentially simple problem.',
    xp: 10,
  },
  {
    id: 'diagnosis-quiz-2',
    type: 'quiz',
    screen: 'Problem Solving',
    question: 'After assembling a table, you notice it wobbles on a flat floor. What\'s the most likely cause?',
    options: [
      'The floor is uneven',
      'One or more legs aren\'t tightened evenly',
      'The table design is flawed',
      'The screws are the wrong size'
    ],
    correctIndex: 1,
    explanation: 'Uneven tightening is the most common cause of wobble. Check that all leg bolts are equally tightened. If one is over-tightened, it can pull the frame out of square. The floor was confirmed flat.',
    xp: 10,
  },

  // ===== MEASUREMENTS & CALCULATIONS =====
  {
    id: 'measurement-intro',
    type: 'info',
    screen: 'Measurements',
    title: 'Precision Matters',
    body: '"Measure twice, cut once" exists for a reason. Common measurement tasks include:\n\n• Centering items on walls\n• Calculating spacing between hooks\n• Determining if furniture fits a space\n• Finding stud centers (typically 16" apart)\n\nSmall errors compound. A 1/4" mistake per shelf becomes 2" off by the 8th shelf.',
    visual: 'resize',
    xp: 5,
  },
  {
    id: 'measurement-quiz-1',
    type: 'quiz',
    screen: 'Calculation Check',
    question: 'A customer wants a 36-inch wide picture centered on an 84-inch wide wall. How far from the LEFT edge of the wall should the LEFT edge of the picture be?',
    options: [
      '18 inches',
      '24 inches',
      '42 inches',
      '48 inches'
    ],
    correctIndex: 1,
    explanation: 'Wall (84") minus picture (36") = 48" of empty space. Divide by 2 for equal margins = 24" on each side. The left edge of the picture should be 24" from the left wall edge.',
    xp: 10,
  },
  {
    id: 'measurement-quiz-2',
    type: 'quiz',
    screen: 'Calculation Check',
    question: 'You need to hang 4 identical hooks evenly spaced across a 50-inch board, with equal spacing at both ends. What is the spacing between each hook?',
    options: [
      '10 inches',
      '12.5 inches',
      '16.67 inches',
      '10 inches from each end, 10 inches between hooks'
    ],
    correctIndex: 0,
    explanation: '4 hooks create 5 equal spaces (end-hook-hook-hook-hook-end). 50" ÷ 5 = 10" between each element. First hook at 10", second at 20", third at 30", fourth at 40".',
    xp: 10,
  },

  // ===== SAFETY =====
  {
    id: 'safety-intro',
    type: 'info',
    screen: 'Safety First',
    title: 'Handyman Safety',
    body: 'Working with tools carries inherent risks. Protecting yourself and the customer\'s property requires constant awareness.\n\nKey safety principles:\n• Wear appropriate PPE\n• Never bypass tool safety features\n• Know your limits - some jobs need licensed professionals\n• Protect floors and furniture from damage',
    visual: 'shield',
    xp: 5,
  },
  {
    id: 'safety-flipcards',
    type: 'flipcard',
    screen: 'Safety Protocols',
    title: 'Critical Safety Knowledge',
    body: 'Flip each card to learn essential safety information.',
    cards: [
      {
        front: 'Electrical Work',
        back: 'NEVER attempt electrical work beyond changing light bulbs or outlet covers. Licensed electrician required for wiring. Lives are at stake.'
      },
      {
        front: 'Gas Appliances',
        back: 'NEVER disconnect or work on gas lines or appliances. Gas leaks can cause explosions. Always refer to licensed professionals.'
      },
      {
        front: 'Load-Bearing Walls',
        back: 'Removing or modifying load-bearing walls can cause structural collapse. Requires structural engineer assessment. Never assume.'
      },
      {
        front: 'PPE Requirements',
        back: 'Safety glasses when drilling. Gloves for sharp edges. Dust mask for particle-generating work. Knee pads for floor work.'
      },
      {
        front: 'Ladder Safety',
        back: 'Three points of contact always. Never stand on top two rungs. Place on stable, level surface. Have someone spot when possible.'
      },
      {
        front: 'Property Protection',
        back: 'Use drop cloths. Remove shoes or use shoe covers. Move fragile items before starting. You are liable for damage caused.'
      },
    ],
    xp: 15,
  },
  {
    id: 'safety-quiz',
    type: 'quiz',
    screen: 'Safety Check',
    question: 'A customer asks you to install a new ceiling fan where a light fixture exists. This requires connecting wires inside the junction box. What should you do?',
    options: [
      'Complete the installation - it\'s just connecting wires',
      'Watch a YouTube tutorial first, then proceed',
      'Explain this requires a licensed electrician and decline the task',
      'Do it only if the breaker is turned off'
    ],
    correctIndex: 2,
    explanation: 'Electrical work beyond basic fixture swaps requires a licensed electrician by law in most jurisdictions. Even with the breaker off, improper wiring can cause fires or electrocution. This is a hard boundary.',
    xp: 10,
  },

  // ===== PROFESSIONAL STANDARDS =====
  {
    id: 'professional-intro',
    type: 'info',
    screen: 'Professionalism',
    title: 'Quality & Standards',
    body: 'Professional handymen are known for:\n\n• Completing work as if it were their own home\n• Cleaning up completely after the job\n• Communicating proactively about issues\n• Admitting when something is beyond their skill\n• Standing behind their work\n\nYour reputation is built one job at a time.',
    visual: 'ribbon',
    xp: 5,
  },
  {
    id: 'professional-quiz',
    type: 'quiz',
    screen: 'Professional Standards',
    question: 'While assembling a bed frame, you accidentally scratch the headboard. The customer hasn\'t noticed. What should you do?',
    options: [
      'Say nothing - it\'s a small scratch',
      'Immediately inform the customer and discuss options',
      'Try to cover it with furniture polish',
      'Mention it casually at the end of the job'
    ],
    correctIndex: 1,
    explanation: 'Honesty builds trust. Immediately inform the customer, apologize, and discuss options (touch-up, discount, replacement part). Hiding damage destroys your reputation when discovered later.',
    xp: 10,
  },

  // ===== CUSTOMER COMMUNICATION =====
  {
    id: 'communication-intro',
    type: 'info',
    screen: 'Communication',
    title: 'Managing Expectations',
    body: 'Clear communication prevents problems:\n\n• Assess the job before starting\n• Set realistic time expectations\n• Explain what you can and cannot do\n• Keep customers informed of progress\n• Document pre-existing damage\n\nUnder-promise and over-deliver beats the reverse.',
    visual: 'chatbubbles',
    xp: 5,
  },
  {
    id: 'communication-quiz',
    type: 'quiz',
    screen: 'Communication',
    question: 'You arrive to assemble what the customer described as "a few shelves." You find 8 large IKEA bookcases still in boxes. The job will take 6+ hours, not the 2 hours booked. What do you do?',
    options: [
      'Start working and inform them it will take longer when finished',
      'Immediately explain the scope mismatch and discuss options before starting',
      'Assemble what you can in 2 hours and leave the rest',
      'Call GIGZii support to cancel the job'
    ],
    correctIndex: 1,
    explanation: 'Address scope issues before starting. The customer may not have realized the time required. Discuss options: extend the booking, prioritize certain pieces, or reschedule. Starting without clarity leads to disputes.',
    xp: 10,
  },

  // ===== COURSE COMPLETE =====
  {
    id: 'complete',
    type: 'info',
    screen: 'Course Complete',
    title: 'Ready for the Exam',
    body: 'You\'ve completed the Handy Gigz course! You\'ve learned:\n\n• Essential tool knowledge\n• Spatial reasoning for assembly\n• Systematic problem diagnosis\n• Measurement and calculations\n• Critical safety boundaries\n• Professional standards\n\nNow pass the certification exam to unlock Furniture Assembly and Handyman jobs.',
    visual: 'trophy',
    xp: 15,
  },
];

// ===== EXAM QUESTION BANK =====
// Mix of problem-solving, spatial reasoning, safety, and practical knowledge
// Requires 80% overall AND 85% on problem-solving questions to pass

export const HANDY_EXAM_QUESTIONS: ExamQuestion[] = [
  // TOOL KNOWLEDGE
  {
    id: 'exam-tool-1',
    prompt: 'Which screwdriver type is most commonly required for flat-pack furniture assembly?',
    options: ['Flathead', 'Phillips', 'Torx', 'Robertson'],
    correctIndex: 1,
    explanation: 'Phillips (cross-head) screwdrivers are standard in most flat-pack furniture.',
  },
  {
    id: 'exam-tool-2',
    prompt: 'When using a power drill to drive screws into wood, what setting should you start with?',
    options: ['Maximum torque', 'Minimum torque', 'Hammer mode', 'Reverse'],
    correctIndex: 1,
    explanation: 'Start with low torque to prevent stripping screws or splitting wood.',
  },
  {
    id: 'exam-tool-3',
    prompt: 'What is the primary purpose of a stud finder?',
    options: [
      'To find electrical wires',
      'To locate wooden framing behind drywall',
      'To measure wall thickness',
      'To detect plumbing pipes'
    ],
    correctIndex: 1,
    explanation: 'Stud finders locate the wooden studs that provide structural support for mounting heavy items.',
  },

  // PROBLEM SOLVING
  {
    id: 'exam-problem-1',
    prompt: 'A newly assembled cabinet door won\'t close properly - it catches on the frame at the top. What adjustment is most likely needed?',
    options: [
      'Replace the hinges',
      'Sand down the door',
      'Adjust the hinge mounting screws to lower the door',
      'Add more screws to the hinge'
    ],
    correctIndex: 2,
    problemSolving: true,
    explanation: 'Hinge adjustments can correct door alignment. Most modern hinges have adjustment screws for this purpose.',
  },
  {
    id: 'exam-problem-2',
    prompt: 'You\'re assembling a desk and realize one screw hole doesn\'t align with its counterpart. The gap is about 3mm. What should you do?',
    options: [
      'Force the screw through at an angle',
      'Drill a new hole to match',
      'Check if a previous step was done incorrectly and correct it',
      'Use a longer screw to bridge the gap'
    ],
    correctIndex: 2,
    problemSolving: true,
    explanation: 'Misaligned holes usually indicate an earlier assembly error. Backtrack and verify all previous steps are correct.',
  },
  {
    id: 'exam-problem-3',
    prompt: 'A customer\'s drawer slides smoothly but slowly falls open on its own. What\'s the most likely issue?',
    options: [
      'The drawer is too heavy',
      'The slides need lubrication',
      'The cabinet isn\'t level - it\'s tilting forward',
      'The slides are installed upside down'
    ],
    correctIndex: 2,
    problemSolving: true,
    explanation: 'If a drawer opens on its own, gravity is pulling it forward, indicating the cabinet tilts forward. Check and level.',
  },
  {
    id: 'exam-problem-4',
    prompt: 'After mounting a shelf bracket, you notice the wall anchor is spinning freely when you tighten the screw. What happened?',
    options: [
      'The screw is too small',
      'The anchor has failed - the drywall hole is too large or the anchor didn\'t expand',
      'You need a different type of screwdriver',
      'The bracket is defective'
    ],
    correctIndex: 1,
    problemSolving: true,
    explanation: 'A spinning anchor means it\'s not gripping. Either the hole was too large or the anchor didn\'t expand properly. Remove and use a larger anchor or relocate.',
  },

  // SPATIAL REASONING
  {
    id: 'exam-spatial-1',
    prompt: 'Instructions show a panel with dowel holes on the RIGHT side facing you. You need to orient the panel so the holes align with the adjacent panel\'s LEFT side. How should you rotate it?',
    options: [
      'Rotate 90 degrees clockwise',
      'Rotate 180 degrees (flip)',
      'No rotation needed - just flip it horizontally',
      'Rotate 90 degrees counter-clockwise'
    ],
    correctIndex: 2,
    problemSolving: true,
    explanation: 'To move holes from right to left, flip the panel horizontally (like turning a page). A 180° rotation would put holes on the other edge vertically.',
  },
  {
    id: 'exam-spatial-2',
    prompt: 'You\'re assembling a bookshelf and the instructions show "A" sides facing inward. After step 3, you realize both A-sides face outward. What went wrong?',
    options: [
      'You used the wrong screws',
      'The panels were likely rotated or flipped incorrectly during assembly',
      'The instructions are wrong',
      'The panels were manufactured incorrectly'
    ],
    correctIndex: 1,
    problemSolving: true,
    explanation: 'Incorrect orientation during early steps is the most common cause. Disassemble to the error point and reassemble with correct orientation.',
  },

  // MEASUREMENTS & CALCULATIONS
  {
    id: 'exam-calc-1',
    prompt: 'You need to install 3 coat hooks evenly spaced on a 48-inch board, with equal spacing at both ends. Where should the MIDDLE hook be placed?',
    options: ['16 inches', '20 inches', '24 inches', '18 inches'],
    correctIndex: 2,
    problemSolving: true,
    explanation: '3 hooks create 4 equal spaces. 48÷4 = 12 inches per space. Middle hook is at 24 inches (the center).',
  },
  {
    id: 'exam-calc-2',
    prompt: 'A TV mount requires a stud. You find one stud and know studs are typically 16 inches apart. The next stud should be at approximately:',
    options: [
      '12 inches in either direction',
      '16 inches in either direction',
      '24 inches in either direction',
      '8 inches in either direction'
    ],
    correctIndex: 1,
    problemSolving: true,
    explanation: 'Standard stud spacing is 16 inches on center. Some older homes use 24 inches.',
  },
  {
    id: 'exam-calc-3',
    prompt: 'A customer wants two identical 24-inch wide pictures hung side-by-side with 4 inches between them, centered on a 72-inch wall. Where should the left edge of the LEFT picture be?',
    options: ['8 inches', '10 inches', '12 inches', '14 inches'],
    correctIndex: 1,
    problemSolving: true,
    explanation: 'Total width: 24+4+24=52 inches. Remaining space: 72-52=20 inches. Divided equally: 10 inches on each side.',
  },

  // SAFETY - CRITICAL
  {
    id: 'exam-safety-1',
    prompt: 'A customer asks you to replace an electrical outlet that "sometimes sparks." What should you do?',
    options: [
      'Turn off the breaker and replace it',
      'Explain this requires a licensed electrician and refer them to one',
      'Test the outlet first to see how serious it is',
      'Replace it only if you feel comfortable'
    ],
    correctIndex: 1,
    safetyRelated: true,
    criticalFail: true,
    explanation: 'A sparking outlet is a fire hazard requiring licensed electrical work. This is not optional - refer to a professional.',
  },
  {
    id: 'exam-safety-2',
    prompt: 'While drilling into a wall, you feel suddenly less resistance and hear a hissing sound. What do you do FIRST?',
    options: [
      'Continue drilling to see what you hit',
      'Stop immediately, evacuate, and call 911 - possible gas line',
      'Cover the hole and try a different location',
      'Call the customer to ask if they know what\'s there'
    ],
    correctIndex: 1,
    safetyRelated: true,
    criticalFail: true,
    explanation: 'Hissing after drilling could indicate a punctured gas line. Stop, evacuate, don\'t use electrical switches, and call emergency services.',
  },
  {
    id: 'exam-safety-3',
    prompt: 'A heavy shelf (60 lbs loaded) needs to be mounted on drywall. You cannot locate any studs in the desired area. What\'s the correct approach?',
    options: [
      'Use multiple heavy-duty drywall anchors',
      'Explain the limitations and suggest a different location or freestanding alternative',
      'Use toggle bolts - they can hold anything',
      'Mount it anyway but warn the customer'
    ],
    correctIndex: 1,
    safetyRelated: true,
    explanation: 'Drywall alone cannot safely support 60+ lbs regardless of anchor type. Professional integrity means explaining limitations, not creating a hazard.',
  },
  {
    id: 'exam-safety-4',
    prompt: 'You\'re on a step ladder and need to reach something 12 inches beyond your comfortable reach. What should you do?',
    options: [
      'Lean and extend your arm',
      'Stand on the top step briefly',
      'Get down and reposition the ladder',
      'Have someone hold the ladder while you lean'
    ],
    correctIndex: 2,
    safetyRelated: true,
    explanation: 'Never overreach on a ladder. Climbing down and repositioning takes seconds - falling causes serious injury. The top step is never safe to stand on.',
  },

  // PROFESSIONAL STANDARDS
  {
    id: 'exam-pro-1',
    prompt: 'You complete a furniture assembly 30 minutes faster than expected. What should you do with the extra time?',
    options: [
      'Leave immediately - you finished the job',
      'Verify all components work properly, tighten everything, and clean up thoroughly',
      'Start on other unrelated tasks around the house',
      'Wait until the full time passes to avoid questions'
    ],
    correctIndex: 1,
    explanation: 'Extra time should be used for quality assurance: test all drawers, doors, and stability. Clean up any packaging. Leave the space better than you found it.',
  },
  {
    id: 'exam-pro-2',
    prompt: 'Mid-assembly, you realize you\'re missing a critical hardware piece from the kit. What\'s the best course of action?',
    options: [
      'Use a similar piece from your toolkit',
      'Inform the customer, stop assembly, contact the manufacturer or retailer for replacement',
      'Complete what you can and have them call you when the piece arrives',
      'Use a substitute like a wood screw of similar size'
    ],
    correctIndex: 1,
    explanation: 'Manufacturer hardware is specifically engineered for load and fit. Substitutes compromise structural integrity. Contact the source for correct replacement parts.',
  },
  {
    id: 'exam-pro-3',
    prompt: 'A customer asks you to mount a TV directly into brick above their fireplace. What should you discuss with them FIRST?',
    options: [
      'The price of a hammer drill rental',
      'Potential risks: heat damage to TV, viewing angle ergonomics, and appropriate mounting hardware for masonry',
      'How long the job will take',
      'Whether you\'ve done this before'
    ],
    correctIndex: 1,
    explanation: 'Professional consultation includes discussing risks: fireplaces can damage TVs through heat, high mounting causes neck strain, and masonry requires specific hardware. Informed customers make better decisions.',
  },

  // INTEGRITY
  {
    id: 'exam-integrity-1',
    prompt: 'You accidentally put a small dent in a wall while moving furniture to work. The customer is not present. What do you do?',
    options: [
      'The customer will probably blame the movers',
      'Take a photo, disclose to the customer immediately, and offer to repair or compensate',
      'See if you can patch it before they notice',
      'Mention it was already there if they ask'
    ],
    correctIndex: 1,
    criticalFail: true,
    explanation: 'Professional integrity requires immediate disclosure of any damage you cause. Hiding damage is dishonest and will damage your reputation when discovered.',
  },
  {
    id: 'exam-integrity-2',
    prompt: 'A customer offers you cash for a "side deal" to avoid the app fees. What do you say?',
    options: [
      'Accept - it\'s more money for you',
      'Politely decline and explain you must work through the GIGZii platform',
      'Accept for future jobs only',
      'Say you\'ll think about it'
    ],
    correctIndex: 1,
    criticalFail: true,
    explanation: 'Off-platform deals violate the terms of service, remove safety protections, and constitute fraud. Always decline firmly but professionally.',
  },

  // PRACTICAL KNOWLEDGE
  {
    id: 'exam-practical-1',
    prompt: 'What does "cam lock" hardware look like and how does it work in flat-pack furniture?',
    options: [
      'A spring-loaded clip that snaps into place',
      'A circular piece in one panel that turns to grab a screw from an adjacent panel',
      'A traditional nut and bolt system',
      'Velcro strips hidden in the joints'
    ],
    correctIndex: 1,
    explanation: 'Cam locks are circular fittings. A screw inserts from one panel into the cam, which rotates to pull panels tightly together. Very common in IKEA furniture.',
  },
  {
    id: 'exam-practical-2',
    prompt: 'Before mounting anything on a wall, what should you ALWAYS do first?',
    options: [
      'Mark the holes for drilling',
      'Check for electrical wires and plumbing using a detector or knowledge of typical locations',
      'Choose your drill bit size',
      'Ask the customer for permission'
    ],
    correctIndex: 1,
    explanation: 'Before any wall penetration, scan for utilities. Electrical wires often run vertically from outlets and horizontally at certain heights. Water pipes are near bathrooms and kitchens.',
  },
  {
    id: 'exam-practical-3',
    prompt: 'A customer\'s furniture instructions are missing page 3. What\'s your best option?',
    options: [
      'Try to figure it out from context',
      'Search the manufacturer\'s website for PDF instructions or call their support',
      'Skip to page 4 and work backwards',
      'Return the furniture to the store for a complete set'
    ],
    correctIndex: 1,
    explanation: 'Most manufacturers have full PDF instructions online. Search by product name/number. Missing steps can cause assembly errors that are hard to correct later.',
  },
];

// Helper to get randomized exam questions
export const getExamQuestions = (count: number = 15): ExamQuestion[] => {
  const shuffled = [...HANDY_EXAM_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

// Exam configuration
export const HANDY_EXAM_CONFIG = {
  totalQuestions: 15,
  timeLimit: 12 * 60 * 1000, // 12 minutes
  lives: 3,
  passingScore: 80, // 80% overall
  passingProblemSolvingScore: 85, // 85% on problem-solving questions
  passingSafetyScore: 100, // Must get ALL safety questions correct
};
