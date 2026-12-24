import test from 'node:test';
import assert from 'node:assert/strict';

process.env.GEMINI_API_KEY ||= 'test';
process.env.JWT_SECRET ||= 'test';
const { buildQuestionPrompt } = await import('../src/services/questionGenerator.js');

const base = { role: 'frontend', difficulty: 'Beginner', count: 5 };

test('a normal interview has no personal instructions', () => {
  const prompt = buildQuestionPrompt(base);
  assert.match(prompt, /exactly 5/);
  assert.doesNotMatch(prompt, /resume|job_description/);
});

test('a resume and a job description are both used, with a skill gap question', () => {
  const prompt = buildQuestionPrompt({ ...base, resume: 'Built Ledgerly', job: 'Needs Docker' });
  assert.match(prompt, /<resume>\nBuilt Ledgerly\n<\/resume>/);
  assert.match(prompt, /<job_description>\nNeeds Docker\n<\/job_description>/);
  assert.match(prompt, /resume does not show/);
});

test('a job description alone never mentions a resume', () => {
  assert.doesNotMatch(buildQuestionPrompt({ ...base, job: 'Needs Docker' }), /resume/);
});

test('very long documents are cut', () => {
  assert.ok(buildQuestionPrompt({ ...base, resume: 'x'.repeat(1e6), job: 'y'.repeat(1e6) }).length < 32000);
});
