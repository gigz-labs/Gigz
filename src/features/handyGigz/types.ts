/**
 * Handy Gigz Native Types
 * For Furniture Assembly & Handyman Certification
 */

export type StepType = 'info' | 'flipcard' | 'quiz' | 'tap' | 'order' | 'spatial' | 'calculation';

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

  // For tap hazard (identifying issues)
  hotspots?: Array<{ x: number; y: number; safe: boolean; label?: string }>;
  tapScene?: string;

  // For order game (assembly sequence)
  items?: string[];
  correctOrder?: number[];
  manual?: {
    title: string;
    productName: string;
    steps: Array<{
      stepNumber: number;
      instruction: string;
      icon?: string;
    }>;
    tips?: string[];
  };

  // For spatial reasoning
  spatialQuestion?: string;
  spatialOptions?: Array<{ id: string; label: string }>;
  spatialCorrectId?: string;

  // For calculation problems
  calculationPrompt?: string;
  calculationAnswer?: number;
  calculationUnit?: string;
  calculationTolerance?: number; // acceptable margin of error
}

export interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  safetyRelated?: boolean;
  problemSolving?: boolean; // marks problem-solving/spatial reasoning questions
  criticalFail?: boolean;
  explanation?: string;
}

export interface StepComponentProps {
  step: CourseStep;
  onContinue: () => void;
  onAnswer?: (correct: boolean) => void;
}

export type HandyGigzStatus = 'required' | 'in_progress' | 'certified';
