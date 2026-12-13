import { JammieCustomization } from './JammieCharacterConfig';

export const QUESTIONS_PER_ROUND = 3;
export const QUIZ_ROUNDS = 4;
export const QUIZ_STAGE_COUNT = QUESTIONS_PER_ROUND * QUIZ_ROUNDS;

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
  | 'run-to-answer'
  | 'final-championship';

export type AnswerIndex = 0 | 1 | 2;
export type AnswerLetter = 'A' | 'B' | 'C';
export type AnswerQuality = 'best' | 'mid' | 'avg';
export type QuizCategory = 'founder' | 'marketing';
export type QuestionDifficulty = 'easy' | 'medium' | 'difficult';
export type QuestionField = 'tech' | 'market' | 'investor' | 'current-affairs';

export const ROUND_FIELDS: readonly QuestionField[] = [
  'tech',
  'market',
  'investor',
  'current-affairs',
] as const;

export const ROUND_FIELD_LABELS: Record<QuestionField, string> = {
  tech: 'Tech',
  market: 'Market',
  investor: 'Investor',
  'current-affairs': 'CA in Market',
};

export type VisualCardKind =
  | 'launch-alerts'
  | 'reel-compare'
  | 'ai-shopping-split'
  | 'logo-mistake'
  | 'email-headers'
  | 'onboarding-pipeline'
  | 'tiny-logos';

export interface AnswerOption {
  letter: AnswerLetter;
  label: string;
  quality: AnswerQuality;
  points: number;
  feedback: string;
}

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuestionDifficulty;
  field?: QuestionField;
  stageNumber: number;
  sport: SportMechanicId;
  question: string;
  visualCard?: VisualCardKind;
  options: [AnswerOption, AnswerOption, AnswerOption];
  correctIndex: AnswerIndex; // Index of the 'best' (100 pt) option
  explanation: string;
  points: number;
}

export type QuizQuestionTemplate = Omit<QuizQuestion, 'stageNumber' | 'sport'>;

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
