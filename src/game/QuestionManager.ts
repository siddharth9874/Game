import { QUIZ_QUESTIONS } from '../data/questions';
import { STAGE_CONFIGS } from '../data/stages';
import { QuizQuestion, StageConfig } from './GameState';

export class QuestionManager {
  private questions: QuizQuestion[];
  private stages: StageConfig[];

  constructor(questions: QuizQuestion[] = QUIZ_QUESTIONS, stages: StageConfig[] = STAGE_CONFIGS) {
    this.questions = questions;
    this.stages = stages;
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
    return this.stages;
  }
}
