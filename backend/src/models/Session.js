import mongoose from 'mongoose';

const score = { type: Number, min: 0, max: 10 };

// How a spoken answer sounded. Missing for typed answers.
const deliverySchema = new mongoose.Schema({ seconds: Number, wordsPerMinute: Number, fillers: Number }, { _id: false });

const rubricSchema = new mongoose.Schema(
  { relevance: score, depth: score, structure: score, examples: score },
  { _id: false }
);

const questionSchema = new mongoose.Schema({
  question: String,
  answer: String,
  score,
  feedback: String,
  correctAnswer: String,
  isFollowUp: { type: Boolean, default: false },
  rubric: rubricSchema,
  delivery: deliverySchema,
  // Later tries at the same question, from "Fix my weak answers"
  retries: [
    new mongoose.Schema(
      { answer: String, score, feedback: String, delivery: deliverySchema, createdAt: { type: Date, default: Date.now } },
      { _id: false }
    ),
  ],
});

const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: String,
    difficulty: String,
    mode: { type: String, enum: ['practice', 'real'], default: 'practice' },
    style: { type: String, enum: ['friendly', 'senior', 'manager'], default: 'friendly' },
    totalQuestions: Number,
    basedOnResume: { type: Boolean, default: false },
    basedOnJob: { type: Boolean, default: false },
    overallScore: score,
    grade: String,
    strengths: [String],
    improvements: [String],
    recommendation: String,
    studyTopics: [String],
    questions: [questionSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Session', sessionSchema);
