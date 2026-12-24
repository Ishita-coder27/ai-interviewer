import test from 'node:test';
import assert from 'node:assert/strict';

process.env.GEMINI_API_KEY ||= 'test';
process.env.JWT_SECRET ||= 'test';
const { buildInsights, findWeakAnswers } = await import('../src/services/insights.js');
const { measureDelivery } = await import('../src/utils/delivery.js');
const { buildEvaluationPrompt } = await import('../src/services/answerEvaluator.js');

const rubric = (n) => ({ relevance: n, depth: n, structure: n, examples: n });
const session = (overallScore, questions, id = 's') => ({ _id: id, role: 'hr', difficulty: 'Beginner', overallScore, createdAt: new Date(), questions });

test('no interviews means no readiness score, not zero', () => {
  assert.deepEqual(buildInsights([]), { readiness: null, trend: [], rubric: null, weakAnswers: 0 });
});

test('the newest interview counts most, and the trend runs oldest to newest', () => {
  const sessions = [session(9, [{ score: 9, rubric: rubric(9) }], 'new'), session(3, [{ score: 3, rubric: rubric(3) }], 'old')];
  const result = buildInsights(sessions);
  assert.equal(result.readiness, Math.round(((9 * 5 + 3 * 4) / 9) * 10));
  assert.deepEqual(result.trend.map((t) => t.id), ['old', 'new']);
  assert.equal(result.rubric.depth, 6);
  assert.equal(result.weakAnswers, 1);
});

test('a better retry takes an answer off the weak list', () => {
  const questions = [{ _id: 1, question: 'a', score: 2, retries: [{ score: 8 }] }, { _id: 2, question: 'b', score: 5 }, { _id: 3, question: 'c', score: 1 }];
  assert.deepEqual(findWeakAnswers([session(3, questions)], 10).map((w) => w.questionId), [3, 2]);
});

test('pace and filler words are only measured for spoken answers', () => {
  assert.equal(measureDelivery('typed answer', 0), null);
  const spoken = measureDelivery('Um basically I, you know, built it. I like React. The umbrella term is fine.', 6);
  assert.deepEqual(spoken, { seconds: 6, wordsPerMinute: 150, fillers: 3 });
});

test('follow-up answers never lead to another follow-up', () => {
  const details = { question: 'q', answer: 'a', role: 'hr', difficulty: 'Beginner', style: 'senior' };
  assert.match(buildEvaluationPrompt({ ...details, isFollowUp: true }), /followUp: always an empty string/);
  assert.match(buildEvaluationPrompt(details), /demanding senior engineer/);
});
