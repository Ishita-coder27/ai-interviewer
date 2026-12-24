import mongoose from 'mongoose';
import Session from '../models/Session.js';
import { evaluateAnswer } from '../services/answerEvaluator.js';
import { bestScore, buildInsights, findWeakAnswers } from '../services/insights.js';
import { measureDelivery } from '../utils/delivery.js';

const LOOK_BACK = 50; // interviews
const MAX_WEAK = 20;

const recentSessions = (userId) => Session.find({ userId }).sort({ createdAt: -1 }).limit(LOOK_BACK).lean();
const serverError = (res, err) => {
  console.error('Practice error:', err.message);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
};

export const getInsights = async (req, res) => {
  try {
    return res.json(buildInsights(await recentSessions(req.user.id)));
  } catch (err) {
    return serverError(res, err);
  }
};

export const getWeakAnswers = async (req, res) => {
  try {
    return res.json(findWeakAnswers(await recentSessions(req.user.id), MAX_WEAK));
  } catch (err) {
    return serverError(res, err);
  }
};

/** Judges another try at a question from an earlier interview and keeps it with the original. */
export const retryAnswer = async (req, res) => {
  try {
    const { sessionId, questionId, spokenSeconds } = req.body;
    const answer = typeof req.body.answer === 'string' ? req.body.answer.trim() : '';
    if (!answer) return res.status(400).json({ message: 'Answer cannot be empty' });

    const session = mongoose.isValidObjectId(sessionId) && mongoose.isValidObjectId(questionId)
      ? await Session.findOne({ _id: sessionId, userId: req.user.id })
      : null;
    const question = session?.questions.id(questionId);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const before = bestScore(question);
    const result = await evaluateAnswer({
      question: question.question,
      answer,
      role: session.role,
      difficulty: session.difficulty,
      style: session.style,
      isFollowUp: true, // a single question, so no follow-up is needed
    });
    const delivery = measureDelivery(answer, spokenSeconds);

    // An estimate made without the AI shouldn't replace a real score.
    if (result.aiGenerated) {
      question.retries.push({ answer, score: result.score, feedback: result.feedback, delivery });
      await session.save();
    }
    return res.json({ ...result, delivery, before, saved: result.aiGenerated });
  } catch (err) {
    return serverError(res, err);
  }
};
