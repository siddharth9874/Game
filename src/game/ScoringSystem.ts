import { AnswerIndex, AnswerQuality, QuizQuestion, StageAttemptRecord } from './GameState';

const HIGH_SCORE_STORAGE_KEY = 'kinetic12_high_score_v1';

export const POINTS_PER_CORRECT = 100;
export const TOTAL_STAGES = 12;
export const MAX_TOTAL_SCORE = POINTS_PER_CORRECT * TOTAL_STAGES;

export interface ScoringSummary {
  totalScore: number;
  maxScore: number;
  bestCount: number;
  midCount: number;
  avgCount: number;
  scorePercent: number;
  highScore: number;
  tierTitle: string;
  summaryCopy: string;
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
      isCorrect: true, // Every option is a valid play (graded Best / Strong / Solid)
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
    const bestCount = this.history.filter((h) => h.quality === 'best').length;
    const midCount = this.history.filter((h) => h.quality === 'mid').length;
    const avgCount = this.history.filter((h) => h.quality === 'avg').length;
    const scorePercent =
      MAX_TOTAL_SCORE > 0 ? Math.round((this.score / MAX_TOTAL_SCORE) * 100) : 0;

    let tierTitle = 'Growth Challenger';
    let summaryCopy =
      'Every play moved the needle—step back onto the path to spot the highest-leverage founder moves across all 12 stages.';

    if (scorePercent >= 90) {
      tierTitle = 'Category Growth Legend';
      summaryCopy =
        'Unstoppable founder & marketing instincts across all 12 stages—you consistently picked the highest-leverage growth moves.';
    } else if (scorePercent >= 75) {
      tierTitle = 'Demand Gen All-Star';
      summaryCopy =
        'Sharp GTM prioritization across hooks, CRO, and unit economics. Just a couple top-tier plays away from a clean sweep.';
    } else if (scorePercent >= 58) {
      tierTitle = 'Rising Brand Builder';
      summaryCopy =
        'Solid growth instincts and smart tactical calls across the board. Run it back to turn strong plays into best-in-class wins.';
    }

    return {
      totalScore: this.score,
      maxScore: MAX_TOTAL_SCORE,
      bestCount,
      midCount,
      avgCount,
      scorePercent,
      highScore: this.highScore,
      tierTitle,
      summaryCopy,
    };
  }
}
