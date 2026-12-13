import { QuizCategory, QuizQuestionTemplate } from '../game/GameState';
import { FOUNDER_QUESTIONS } from './questionBanks/founder';
import { MARKETING_QUESTIONS } from './questionBanks/marketing';

export const QUESTION_BANKS: Record<QuizCategory, QuizQuestionTemplate[]> = {
  founder: FOUNDER_QUESTIONS,
  marketing: MARKETING_QUESTIONS,
};
