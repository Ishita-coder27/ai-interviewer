import dotenv from 'dotenv';

dotenv.config();

export const env = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  JWT_SECRET: process.env.JWT_SECRET,
  // Shared login: lets people arrive already signed in from Acadence.
  ACADENCE_API_URL: (process.env.ACADENCE_API_URL || '').trim().replace(/\/+$/, ''),
  ACADENCE_SSO_SECRET: process.env.ACADENCE_SSO_SECRET,
};

// Anyone who knows the signing secret can log in as anyone, so there is no default.
if (!env.JWT_SECRET) {
  throw new Error('Missing JWT_SECRET in environment variables');
}

export default env;
