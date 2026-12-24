import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from './env.js';

if (!env.GEMINI_API_KEY) {
  throw new Error('Missing GEMINI_API_KEY in environment variables');
}

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

// Gemini is sometimes too busy to answer, and older models get switched off.
// Try the fast model twice, then its bigger version.
const ATTEMPTS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.5-flash'];
const PAUSE_MS = 700;
const shouldRetry = (error) => [404, 429, 500, 503].includes(error.status);

export const getModel = () => ({
  async generateContent(prompt) {
    for (const [i, model] of ATTEMPTS.entries()) {
      try {
        return await genAI
          .getGenerativeModel({
            model,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 8192, // includes the model's thinking, so short limits cut answers off
              responseMimeType: 'application/json',
            },
          })
          .generateContent(prompt);
      } catch (error) {
        if (!shouldRetry(error) || i === ATTEMPTS.length - 1) throw error;
        await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
      }
    }
  },
});
