import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BRAIN_LESSONS,
  BRAIN_PROGRESS_KEY,
  brainLessonStars,
  createBrainProgress,
  gradeBrainAnswer,
  loadBrainProgress,
  recordBrainLesson,
  saveBrainProgress,
} from '../src/shared/brain-challenges.js';

test('every thinking lesson has two solvable practice questions', () => {
  assert.equal(BRAIN_LESSONS.length, 13);
  for (const lesson of BRAIN_LESSONS) {
    assert.equal(lesson.questions.length, 2, lesson.id);
    assert.ok(lesson.methodSteps.length >= 3, lesson.id);
    for (const question of lesson.questions) {
      assert.ok(question.hints.length >= 2, `${lesson.id}:${question.id}`);
      assert.ok(question.explanation.length > 0, `${lesson.id}:${question.id}`);
      assert.equal(gradeBrainAnswer(question, question.solution), true, `${lesson.id}:${question.id}`);
    }
  }
});

test('numeric answers accept typed integers and reject empty or incorrect input', () => {
  const question = BRAIN_LESSONS.flatMap(lesson => lesson.questions).find(item => item.kind === 'number')!;
  assert.equal(gradeBrainAnswer(question, String(question.solution)), true);
  assert.equal(gradeBrainAnswer(question, '   '), false);
  assert.equal(gradeBrainAnswer(question, Number(question.solution) + 1), false);
});

test('ordered steps only pass in the declared sequence', () => {
  const question = BRAIN_LESSONS.flatMap(lesson => lesson.questions).find(item => item.kind === 'order')!;
  const solution = question.solution as number[];
  assert.equal(gradeBrainAnswer(question, solution), true);
  assert.equal(gradeBrainAnswer(question, [...solution].reverse()), false);
  assert.equal(gradeBrainAnswer(question, solution.slice(0, -1)), false);
});

test('lesson stars reward completion, independent work and first-try accuracy', () => {
  assert.equal(brainLessonStars({ completed: true, firstTryCorrect: 2, hintsUsed: 0 }), 3);
  assert.equal(brainLessonStars({ completed: true, firstTryCorrect: 2, hintsUsed: 1 }), 2);
  assert.equal(brainLessonStars({ completed: true, firstTryCorrect: 1, hintsUsed: 2 }), 1);
  assert.equal(brainLessonStars({ completed: true, firstTryCorrect: 0, hintsUsed: 0 }), 1);
  assert.equal(brainLessonStars({ completed: false, firstTryCorrect: 2, hintsUsed: 0 }), 0);
});

test('lesson results persist best stars and ignore malformed or future saves', () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
  const lesson = BRAIN_LESSONS[0];
  const initial = createBrainProgress();
  const completed = recordBrainLesson(initial, lesson.id, { completed: true, firstTryCorrect: 2, hintsUsed: 0 });
  assert.equal(completed.lessons[lesson.id].stars, 3);
  assert.equal(saveBrainProgress(storage, completed), true);
  assert.equal(storage.getItem(BRAIN_PROGRESS_KEY) !== null, true);
  assert.deepEqual(loadBrainProgress(storage), completed);

  values.set(BRAIN_PROGRESS_KEY, '{broken');
  assert.deepEqual(loadBrainProgress(storage), createBrainProgress());
  values.set(BRAIN_PROGRESS_KEY, JSON.stringify({ version: 999, lessons: {} }));
  assert.deepEqual(loadBrainProgress(storage), createBrainProgress());
});
