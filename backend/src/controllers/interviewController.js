import { generateQuestions } from '../services/questionGenerator.js';
import { evaluateAnswer } from '../services/answerEvaluator.js';
import { measureDelivery } from '../utils/delivery.js';
import Session from '../models/Session.js';
import { generateReport } from '../services/reportGenerator.js';
import { getResume, NotConnected } from '../services/acadence.js';
import User from '../models/User.js';

const MIN_QUESTIONS = 1;
const MAX_QUESTIONS = 15;
const DEFAULT_QUESTIONS = 5;

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

const getQuestions = async (options) => {
  const { role, difficulty, count } = options;
  try {
    const questions = await generateQuestions(options);
    if (!questions.length) throw new Error('no questions returned');
    return { questions, aiGenerated: true };
  } catch (error) {
    console.error('❌ Gemini question generation failed:', error.message);
    const questions = [
      `Explain the core concepts of ${role || 'fullstack'} at ${difficulty || 'Intermediate'} level.`,
      `Describe a real-world project where you applied ${role || 'fullstack'} skills.`,
      `How would you approach a challenging problem in ${role || 'fullstack'}?`,
      `What trade-offs would you consider when designing a solution for ${role || 'fullstack'}?`,
      `How do you ensure quality and maintainability in ${role || 'fullstack'} work?`,
      `What would you improve in a typical ${role || 'fullstack'} system?`,
      `How do you handle debugging and performance issues in ${role || 'fullstack'}?`,
      `What would you explain to a junior teammate about ${role || 'fullstack'}?`,
    ].slice(0, count);
    return { questions, aiGenerated: false };
  }
};

/** Questions from the last few interviews for this role, so practice doesn't repeat itself. */
const recentQuestions = async (userId, role) => {
  const sessions = await Session.find({ userId, role }).sort({ createdAt: -1 }).limit(4).select('questions.question').lean();
  return sessions.flatMap((s) => s.questions.map((q) => q.question)).filter(Boolean).slice(0, 40);
};

const generateLocalReport = (history, role) => {
  const avg = parseFloat((history.reduce((s, h) => s + (Number(h.score) || 0), 0) / history.length).toFixed(1));
  const grade = avg >= 9 ? 'A' : avg >= 7 ? 'B' : avg >= 5 ? 'C' : avg >= 3 ? 'D' : 'F';
  const strengths = avg >= 7 ? ['Strong conceptual understanding', 'Clear and structured communication', 'Good use of technical terminology'] : avg >= 5 ? ['Covered basic concepts well', 'Attempted all questions confidently', 'Shows practical awareness of topics'] : ['Attempted every question', 'Shows initiative to learn', 'Basic familiarity with the domain'];
  const improvements = avg >= 7 ? ['Add more real-world project examples', 'Explore edge cases and tradeoffs', 'Practice system design questions'] : avg >= 5 ? ['Strengthen core fundamentals', 'Use more technical keywords', 'Practice explaining with examples'] : ['Review fundamental concepts', 'Practice speaking answers out loud', 'Build more hands-on projects'];
  const topics = { frontend: ['React Hooks & Lifecycle', 'JavaScript Closures & Async', 'CSS Layout & Responsive Design', 'Performance Optimization'], backend: ['REST API Design', 'Database Indexing & Queries', 'JWT Auth & Security', 'Caching Strategies'], fullstack: ['System Architecture', 'Auth Flow End-to-End', 'Database Design', 'Deployment & DevOps'], dsa: ['Arrays & Two Pointers', 'Trees & Graph Traversal', 'Dynamic Programming', 'Sorting Algorithms'], system: ['Scalability Patterns', 'CAP Theorem', 'Database Sharding', 'Microservices Design'], hr: ['STAR Method Answers', 'Leadership Examples', 'Conflict Resolution', 'Career Goal Clarity'] };
  const roleKey = (role || '').toLowerCase().replace(/\s+/g, '');
  const studyTopics = topics[roleKey] || topics.fullstack;
  const recommendation = avg >= 7 ? `You performed well in this ${role} interview. Focus on advanced topics and system design to reach the next level.` : avg >= 5 ? `You have a decent foundation in ${role}. Strengthen your core concepts and practice explaining with examples.` : `Keep practicing ${role} fundamentals. Build small projects and review the study topics below.`;
  return { overallScore: avg, grade, strengths, improvements, recommendation, studyTopics };
};

export const startInterview = async (req, res) => {
  try {
    const { role, difficulty, style, savedResumeId } = req.body;
    if (!role || !difficulty) return res.status(400).json({ message: 'role and difficulty are required' });
    let resume = clean(req.body.resumeText);
    let job = clean(req.body.jobDescription);

    if (typeof savedResumeId === 'string' && savedResumeId) {
      const user = await User.findById(req.user.id).select('+acadenceToken');
      const saved = await getResume(user?.acadenceToken, savedResumeId);
      if (!saved) return res.status(404).json({ message: 'That saved resume no longer exists. Please pick another one.' });
      resume = saved.text;
      job = job || saved.jobDescription; // the job it was scanned for
    }

    const wanted = Math.trunc(Number(req.body.totalQuestions)) || DEFAULT_QUESTIONS;
    const count = Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, wanted));
    const asked = await recentQuestions(req.user.id, role);
    const { questions, aiGenerated } = await getQuestions({ role, difficulty, count, style, resume, job, asked });
    return res.json({
      question: questions[0],
      allQuestions: questions,
      totalQuestions: questions.length, // the AI can return fewer than asked
      aiGenerated,
      basedOnResume: aiGenerated && Boolean(resume),
      basedOnJob: aiGenerated && Boolean(job),
    });
  } catch (err) {
    if (err instanceof NotConnected) {
      return res.status(409).json({ message: 'To use a saved resume, open Voca AI from Acadence again. You can also upload the PDF here.' });
    }
    console.error('Interview start failed:', err.message);
    return res.status(500).json({ message: "We couldn't start the interview. Please try again." });
  }
};

export const answerInterview = async (req, res) => {
  try {
    const { role, difficulty, style, question, questionNumber, totalQuestions, allQuestions, isFollowUp, spokenSeconds } = req.body;
    if (!role || !difficulty || !question) return res.status(400).json({ message: 'role, difficulty, and question are required' });
    const answer = clean(req.body.answer);
    if (!answer) return res.status(400).json({ message: 'Answer cannot be empty' });

    const result = await evaluateAnswer({ question: String(question), answer, role, difficulty, style, isFollowUp: isFollowUp === true });
    const isLast = Number(questionNumber) >= Number(totalQuestions);
    const nextQuestion = (!isLast && Array.isArray(allQuestions) && allQuestions[Number(questionNumber)]) || null;
    return res.json({ ...result, delivery: measureDelivery(answer, spokenSeconds), nextQuestion });
  } catch (err) {
    console.error('Judging an answer failed:', err.message);
    return res.status(500).json({ message: "We couldn't check that answer. Please try again." });
  }
};

export const reportInterview = async (req, res) => {
  try {
    const { role, difficulty, history } = req.body;
    if (!history || !Array.isArray(history) || history.length === 0) return res.status(400).json({ message: 'history array is required' });
    // Score and grade are plain averages. The written feedback comes from the AI,
    // with general advice as a backup if it can't be reached.
    const basic = generateLocalReport(history, role);
    try {
      const personal = await generateReport({ role, difficulty, style: req.body.style, history });
      return res.json({ ...basic, ...personal, aiGenerated: true });
    } catch (error) {
      console.error('AI report failed, using general advice:', error.message);
      return res.json({ ...basic, aiGenerated: false });
    }
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
