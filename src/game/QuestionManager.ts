import { QUESTION_BANKS } from '../data/questions';
import { GAME_STAGES } from '../data/stages';
import {
  QuestionDifficulty,
  QUESTIONS_PER_ROUND,
  QuizCategory,
  QuizQuestion,
  QuizQuestionTemplate,
  QUIZ_STAGE_COUNT,
  ROUND_FIELDS,
  StageConfig,
} from './GameState';

const QUESTION_COUNTS: Record<QuestionDifficulty, number> = {
  easy: 4,
  medium: 4,
  difficult: 4,
};

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export class QuestionManager {
  private questions: QuizQuestion[] = [];
  private readonly stages: StageConfig[];
  private selectedCategory: QuizCategory = 'founder';

  constructor(stages: StageConfig[] = GAME_STAGES) {
    if (stages.length !== QUIZ_STAGE_COUNT) {
      throw new Error(`The quiz requires exactly ${QUIZ_STAGE_COUNT} stages; received ${stages.length}.`);
    }
    this.stages = stages;
    this.prepareQuiz(this.selectedCategory);
  }

  public setCategory(category: QuizCategory): void {
    this.selectedCategory = category;
  }

  public prepareQuiz(category: QuizCategory = this.selectedCategory): void {
    const bank = QUESTION_BANKS[category];
    const selected: QuizQuestionTemplate[] = [];

    const hasFields = ROUND_FIELDS.every(
      (field) => bank.filter((question) => question.field === field).length >= QUESTIONS_PER_ROUND,
    );

    if (hasFields) {
      for (const field of ROUND_FIELDS) {
        const available = shuffled(bank.filter((question) => question.field === field));
        selected.push(...available.slice(0, QUESTIONS_PER_ROUND));
      }
    } else {
      for (const [difficulty, count] of Object.entries(QUESTION_COUNTS) as [QuestionDifficulty, number][]) {
        const available = shuffled(bank.filter((question) => question.difficulty === difficulty));
        if (available.length < count) {
          throw new Error(
            `The ${category} question bank needs ${count} ${difficulty} questions; found ${available.length}.`,
          );
        }
        selected.push(...available.slice(0, count));
      }
    }

    this.selectedCategory = category;
    this.questions = selected.map((question, index) => ({
      ...question,
      stageNumber: this.stages[index].stageNumber,
      sport: this.stages[index].sport,
    }));
  }

  public getSelectedCategory(): QuizCategory {
    return this.selectedCategory;
  }

  public getTotalStages(): number {
    return this.questions.length;
  }

  public getQuestion(stageIndex: number): QuizQuestion {
    const clamped = Math.max(0, Math.min(stageIndex, this.questions.length - 1));
    return this.questions[clamped];
  }

  public getStageConfig(stageIndex: number): StageConfig {
    const clamped = Math.max(0, Math.min(stageIndex, this.stages.length - 1));
    return this.stages[clamped];
  }

  public getAllStages(): StageConfig[] {
    return [...this.stages];
  }
}
