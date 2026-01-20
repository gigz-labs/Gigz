/**
 * Gigz Ready Native Types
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
}

export interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  safetyRelated?: boolean;
  criticalFail?: boolean;
}

export interface StepComponentProps {
  step: CourseStep;
  onContinue: () => void;
  onAnswer?: (correct: boolean) => void;
}

export type GigzReadyStatus = 'required' | 'in_progress' | 'certified';
