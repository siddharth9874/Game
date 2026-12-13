import assert from 'node:assert/strict';
import test from 'node:test';
import { GAME_STAGES } from '../src/data/stages';
import { QuestionManager } from '../src/game/QuestionManager';

test('founder quiz selects 12 unique questions across tech, market, investor, and CA rounds', () => {
  const manager = new QuestionManager();
  manager.prepareQuiz('founder');

  const questions = Array.from({ length: manager.getTotalStages() }, (_, index) =>
    manager.getQuestion(index),
  );

  assert.equal(questions.length, 12);
  assert.deepEqual(
    questions.map((question) => question.field),
    [
      'tech', 'tech', 'tech',
      'market', 'market', 'market',
      'investor', 'investor', 'investor',
      'current-affairs', 'current-affairs', 'current-affairs',
    ],
  );
  assert.ok(questions.every((question) => question.category === 'founder'));
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  assert.deepEqual(
    questions.map(({ stageNumber, sport }) => ({ stageNumber, sport })),
    GAME_STAGES.map(({ stageNumber, sport }) => ({ stageNumber, sport })),
  );
});

test('marketing quiz selects twelve unique questions in the requested difficulty order', () => {
  const manager = new QuestionManager();
  manager.prepareQuiz('marketing');

  const questions = Array.from({ length: manager.getTotalStages() }, (_, index) =>
    manager.getQuestion(index),
  );

  assert.equal(questions.length, 12);
  assert.deepEqual(
    questions.map((question) => question.difficulty),
    [
      'easy', 'easy', 'easy', 'easy',
      'medium', 'medium', 'medium', 'medium',
      'difficult', 'difficult', 'difficult', 'difficult',
    ],
  );
  assert.ok(questions.every((question) => question.category === 'marketing'));
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  assert.deepEqual(
    questions.map(({ stageNumber, sport }) => ({ stageNumber, sport })),
    GAME_STAGES.map(({ stageNumber, sport }) => ({ stageNumber, sport })),
  );
});
