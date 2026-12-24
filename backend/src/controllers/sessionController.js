import mongoose from 'mongoose';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { recordInterview } from '../services/acadence.js';
import { styleId } from '../services/interviewerStyles.js';

export const saveSession = async (req, res) => {
  try {
    const { role, difficulty, mode, style, totalQuestions, history, report, basedOnResume, basedOnJob } = req.body;
    if (!Array.isArray(history) || !history.length || !report) {
      return res.status(400).json({ message: 'history and report are required' });
    }
    const session = await Session.create({
      userId: req.user.id,
      role,
      difficulty,
      mode: mode === 'real' ? 'real' : 'practice',
      style: styleId(style),
      totalQuestions,
      basedOnResume: basedOnResume === true,
      basedOnJob: basedOnJob === true,
      overallScore: report.overallScore,
      grade: report.grade,
      strengths: report.strengths,
      improvements: report.improvements,
      recommendation: report.recommendation,
      studyTopics: report.studyTopics,
      questions: history.map((h) => ({
        question: h.question,
        answer: h.answer,
        score: h.score,
        feedback: h.feedback,
        correctAnswer: h.correctAnswer,
        isFollowUp: h.isFollowUp === true,
        rubric: h.rubric || undefined,
        delivery: h.delivery || undefined,
      })),
    });

    const user = await User.findById(req.user.id).select('+acadenceToken');
    const acadencePoints = await recordInterview(user?.acadenceToken, session._id, req.headers['x-timezone-offset']);
    return res.status(201).json({ ...session.toObject(), acadencePoints });
  } catch (err) {
    console.error('Saving interview failed:', err.message);
    return res.status(500).json({ message: "We couldn't save this interview. Please try again." });
  }
};

export const getMySessions = async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('role difficulty mode overallScore grade totalQuestions basedOnResume basedOnJob createdAt');
    return res.json(sessions);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

/** One finished interview with every question, answer and the full report. */
export const getSession = async (req, res) => {
  try {
    const session = mongoose.isValidObjectId(req.params.id)
      ? await Session.findOne({ _id: req.params.id, userId: req.user.id })
      : null;
    if (!session) return res.status(404).json({ message: 'Interview not found' });
    return res.json(session);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
