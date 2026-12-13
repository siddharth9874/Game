import assert from 'node:assert/strict';
import test from 'node:test';
import { QuestionManager } from '../src/game/QuestionManager';
import { ScoringSystem } from '../src/game/ScoringSystem';

test('summary counts correct and incorrect answers for the result bar', () => {
  const questions = new QuestionManager();
  questions.prepareQuiz('founder');
  const scoring = new ScoringSystem();

  for (let index = 0; index < questions.getTotalStages(); index += 1) {
    const question = questions.getQuestion(index);
    const selectedIndex =
      index === questions.getTotalStages() - 1
        ? question.correctIndex === 0
          ? 1
          : 0
        : question.correctIndex;

    scoring.recordAttempt(question, selectedIndex);
  }

  const summary = scoring.getSummary();
  assert.equal(summary.correctCount, 11);
  assert.equal(summary.incorrectCount, 1);
  assert.equal(summary.vibeCheck.length, 4);
  assert.ok(summary.vibeCheck.some((trait) => trait.id === 'leadership' && trait.passed));
  assert.ok(summary.vibeCheck.some((trait) => trait.id === 'finance' && trait.passed));
});
