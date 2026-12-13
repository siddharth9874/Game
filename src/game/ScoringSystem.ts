import { AnswerIndex, AnswerQuality, QuizQuestion, QUIZ_STAGE_COUNT, StageAttemptRecord } from './GameState';

const HIGH_SCORE_STORAGE_KEY = 'kinetic12_high_score_v2';

export const POINTS_PER_CORRECT = 100;
export const TOTAL_STAGES = QUIZ_STAGE_COUNT;
export const MAX_TOTAL_SCORE = POINTS_PER_CORRECT * TOTAL_STAGES;

export interface VibeCheckTrait {
  id: string;
  label: string;
  passed: boolean;
  tag: string;
}

export interface ScoringSummary {
  totalScore: number;
  maxScore: number;
  correctCount: number;
  incorrectCount: number;
  scorePercent: number;
  highScore: number;
  tierTitle: string;
  summaryCopy: string;
  vibeCheck: VibeCheckTrait[];
}

export class ScoringSystem {
  private score = 0;
  private history: StageAttemptRecord[] = [];
  private submittedQuestionIds = new Set<string>();
  private highScore = 0;

  constructor() {
    this.highScore = this.loadHighScore();
  }

  private loadHighScore(): number {
    try {
      const raw = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
      const parsed = raw ? Number(raw) : 0;
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private persistHighScore(value: number): void {
    try {
      window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(value));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  public reset(): void {
    this.score = 0;
    this.history = [];
    this.submittedQuestionIds.clear();
  }

  public hasSubmitted(questionId: string): boolean {
    return this.submittedQuestionIds.has(questionId);
  }

  public recordAttempt(question: QuizQuestion, selectedIndex: AnswerIndex): StageAttemptRecord | null {
    if (this.submittedQuestionIds.has(question.id)) {
      return null;
    }

    this.submittedQuestionIds.add(question.id);
    const chosenOption = question.options[selectedIndex];
    const quality: AnswerQuality = chosenOption.quality;
    const pointsEarned = chosenOption.points;
    this.score += pointsEarned;

    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.persistHighScore(this.highScore);
    }

    const record: StageAttemptRecord = {
      questionId: question.id,
      stageNumber: question.stageNumber,
      sport: question.sport,
      selectedIndex,
      correctIndex: question.correctIndex,
      quality,
      isCorrect: selectedIndex === question.correctIndex,
      pointsEarned,
    };

    this.history.push(record);
    return record;
  }

  public getScore(): number {
    return this.score;
  }

  public getHighScore(): number {
    return this.highScore;
  }

  public getHistory(): StageAttemptRecord[] {
    return [...this.history];
  }

  public getSummary(): ScoringSummary {
    const correctCount = this.history.filter((attempt) => attempt.isCorrect).length;
    const incorrectCount = this.history.length - correctCount;
    const scorePercent =
      MAX_TOTAL_SCORE > 0 ? Math.round((this.score / MAX_TOTAL_SCORE) * 100) : 0;

    let tierTitle = 'Growth Challenger';
    let summaryCopy =
        'Every play moved the needle—step back onto the path to spot the highest-leverage moves across all 12 stages.';

    if (scorePercent >= 90) {
      tierTitle = 'Category Growth Legend';
      summaryCopy =
        'Unstoppable instincts across all 12 stages—you consistently picked the highest-leverage growth moves.';
    } else if (scorePercent >= 75) {
      tierTitle = 'Demand Gen All-Star';
      summaryCopy =
        'Sharp GTM prioritization across hooks, CRO, and unit economics. Just a couple top-tier plays away from a clean sweep.';
    } else if (scorePercent >= 58) {
      tierTitle = 'Rising Brand Builder';
      summaryCopy =
        'Solid growth instincts and smart tactical calls across the board. Run it back to turn strong plays into best-in-class wins.';
    }

    const roundScore = (roundIdx: number): number => {
      const startStage = roundIdx * 3 + 1;
      const endStage = startStage + 2;
      const attempts = this.history.filter(
        (a) => a.stageNumber >= startStage && a.stageNumber <= endStage,
      );
      if (attempts.length === 0) return 0;
      const earned = attempts.reduce((sum, a) => sum + a.pointsEarned, 0);
      return Math.round((earned / (attempts.length * POINTS_PER_CORRECT)) * 100);
    };

    const techPct = roundScore(0);
    const marketPct = roundScore(1);
    const financePct = roundScore(2);

    const vibeCheck: VibeCheckTrait[] = [
      {
        id: 'leadership',
        label: 'Leadership Quality',
        passed: scorePercent >= 75 || correctCount >= 6,
        tag: scorePercent >= 75 || correctCount >= 6 ? 'Locked In' : 'Warming Up',
      },
      {
        id: 'finance',
        label: 'Finance & Investor IQ',
        passed: financePct >= 80,
        tag: financePct >= 80 ? 'Deal Ready' : 'Building',
      },
      {
        id: 'tech',
        label: 'Tech Instincts',
        passed: techPct >= 80,
        tag: techPct >= 80 ? 'Ship-First' : 'Iterating',
      },
      {
        id: 'market',
        label: 'Market Sense',
        passed: marketPct >= 80,
        tag: marketPct >= 80 ? 'Demand-Led' : 'Testing',
      },
    ];

    return {
      totalScore: this.score,
      maxScore: MAX_TOTAL_SCORE,
      correctCount,
      incorrectCount,
      scorePercent,
      highScore: this.highScore,
      tierTitle,
      summaryCopy,
      vibeCheck,
    };
  }
}
