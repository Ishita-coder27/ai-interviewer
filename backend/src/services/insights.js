import { RUBRIC } from './answerEvaluator.js';

const RECENT = 5;
const TREND = 10;
export const WEAK_BELOW = 7;

const average = (numbers) => numbers.reduce((a, b) => a + b, 0) / numbers.length;

/** The best score an answer has reached, counting later tries. */
export const bestScore = (question) => Math.max(question.score || 0, ...(question.retries || []).map((r) => r.score));

/** Everything the dashboard says about progress. `sessions` are newest first. */
export const buildInsights = (sessions) => {
  if (!sessions.length) return { readiness: null, trend: [], rubric: null, weakAnswers: 0 };

  // Newest interview counts most: weights 5, 4, 3, 2, 1.
  const recent = sessions.slice(0, RECENT);
  const weights = recent.map((_, i) => RECENT - i);
  const weighted = recent.reduce((sum, s, i) => sum + (s.overallScore || 0) * weights[i], 0);
  const readiness = Math.round((weighted / weights.reduce((a, b) => a + b, 0)) * 10);

  const scorecards = recent.flatMap((s) => s.questions.map((q) => q.rubric)).filter((r) => r && r.relevance != null);
  const rubric = scorecards.length
    ? Object.fromEntries(RUBRIC.map((key) => [key, Number(average(scorecards.map((r) => r[key])).toFixed(1))]))
    : null;

  return {
    readiness,
    trend: sessions.slice(0, TREND).reverse().map((s) => ({ id: s._id, score: s.overallScore, date: s.createdAt })),
    rubric,
    weakAnswers: sessions.flatMap((s) => s.questions).filter((q) => bestScore(q) < WEAK_BELOW).length,
  };
};

/** Answers worth another try, lowest first. */
export const findWeakAnswers = (sessions, limit) =>
  sessions
    .flatMap((s) => s.questions.map((q) => ({ session: s, question: q, best: bestScore(q) })))
    .filter(({ best }) => best < WEAK_BELOW)
    .sort((a, b) => a.best - b.best)
    .slice(0, limit)
    .map(({ session, question, best }) => ({
      sessionId: session._id,
      questionId: question._id,
      role: session.role,
      difficulty: session.difficulty,
      question: question.question,
      bestScore: best,
      tries: 1 + (question.retries?.length || 0),
    }));
