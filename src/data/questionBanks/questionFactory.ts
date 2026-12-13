import {
  AnswerLetter,
  AnswerOption,
  QuizCategory,
  QuestionDifficulty,
  QuestionField,
  QuizQuestionTemplate,
  VisualCardKind,
} from '../../game/GameState';

type DraftOption = Pick<AnswerOption, 'label' | 'quality' | 'feedback'>;

const LETTERS: AnswerLetter[] = ['A', 'B', 'C'];
const POINTS: Record<AnswerOption['quality'], number> = {
  best: 100,
  mid: 70,
  avg: 40,
};

export function createQuestion(
  id: string,
  category: QuizCategory,
  difficulty: QuestionDifficulty,
  question: string,
  options: [DraftOption, DraftOption, DraftOption],
  explanation: string,
  visualCard?: VisualCardKind,
  field?: QuestionField,
): QuizQuestionTemplate {
  const correctIndices = options.flatMap((option, index) => option.quality === 'best' ? [index] : []);
  if (correctIndices.length !== 1) {
    throw new Error(`Question "${id}" must have exactly one best answer.`);
  }

  return {
    id,
    category,
    difficulty,
    ...(field ? { field } : {}),
    question,
    ...(visualCard ? { visualCard } : {}),
    options: options.map((option, index) => ({
      ...option,
      letter: LETTERS[index],
      points: POINTS[option.quality],
    })) as QuizQuestionTemplate['options'],
    correctIndex: correctIndices[0] as QuizQuestionTemplate['correctIndex'],
    explanation,
    points: POINTS.best,
  };
}
