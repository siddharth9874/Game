import { JammieCustomization } from './JammieCharacterConfig';

export type SportMechanicId =
  | 'archery'
  | 'javelin'
  | 'football'
  | 'cricket'
  | 'basketball'
  | 'bowling'
  | 'golf'
  | 'tennis'
  | 'baseball'
  | 'disc-throw'
  | 'table-tennis'
  | 'final-championship';

export type AnswerIndex = 0 | 1 | 2;
export type AnswerLetter = 'A' | 'B' | 'C';
export type AnswerQuality = 'best' | 'mid' | 'avg';

export interface AnswerOption {
  letter: AnswerLetter;
  label: string;
  quality: AnswerQuality;
  points: number;
  feedback: string;
}

export interface QuizQuestion {
  id: string;
  stageNumber: number;
  sport: SportMechanicId;
  question: string;
  options: [AnswerOption, AnswerOption, AnswerOption];
  correctIndex: AnswerIndex; // Index of the 'best' (100 pt) option
  explanation: string;
  points: number;
}

export interface StageConfig {
  stageNumber: number;
  sport: SportMechanicId;
  title: string;
  runwayWord: string;
  actionVerb: string;
  instructionDesktop: string;
  instructionMobile: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    fog: string;
    skyTop: string;
  };
}

export type GamePhase =
  | 'INTRO'
  | 'READY'
  | 'QUESTION'
  | 'AIMING'
  | 'ACTION'
  | 'RESULT'
  | 'TRANSITION'
  | 'COMPLETED';

export interface StageAttemptRecord {
  questionId: string;
  stageNumber: number;
  sport: SportMechanicId;
  selectedIndex: AnswerIndex;
  correctIndex: AnswerIndex;
  quality: AnswerQuality;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface GameSnapshot {
  phase: GamePhase;
  stageIndex: number; // 0..11
  score: number;
  maxScore: number;
  hoveredTarget: AnswerIndex | null;
  lockedTarget: AnswerIndex | null;
  chargeLevel: number; // 0..1
  lastAttempt: StageAttemptRecord | null;
  history: StageAttemptRecord[];
  isPaused: boolean;
  accessibleMode: boolean;
  muted: boolean;
  groovePlaying: boolean;
  highScore: number;
  characterConfig: JammieCustomization;
  introScrollProgress: number; // 0 = flat crimson hero, 1 = entered 3D scrolling path
}

export interface ProjectedTargetPoint {
  index: AnswerIndex;
  x: number; // viewport px
  y: number; // viewport px
  visible: boolean;
}
