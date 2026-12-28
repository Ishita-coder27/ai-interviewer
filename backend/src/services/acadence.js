import { env } from '../config/env.js';

// Acadence may be asleep, and then needs about a minute to answer. The person only waits a moment for their points.
const WAKE_UP_MS = 90_000;
const POINTS_WAIT_MS = 8000;

export const ssoEnabled = () => Boolean(env.ACADENCE_API_URL && env.ACADENCE_SSO_SECRET);

/** Swaps the one-time code from Acadence for the person's id, name and verified email. */
export const redeemCode = async (code) => {
  const res = await fetch(`${env.ACADENCE_API_URL}/api/sso/redeem`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-SSO-Secret': env.ACADENCE_SSO_SECRET },
    body: JSON.stringify({ app: 'voca', code }),
    signal: AbortSignal.timeout(WAKE_UP_MS),
  });
  if (res.status === 400) return null; // expired or already used
  if (!res.ok) throw new Error(`Acadence sign-in answered ${res.status}`);
  return res.json();
};

/** Thrown when the person has to come in through Acadence again. */
export class NotConnected extends Error {}

const getResumes = async (token, path = '') => {
  if (!ssoEnabled() || !token) throw new NotConnected();
  const res = await fetch(`${env.ACADENCE_API_URL}/api/resumes${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(WAKE_UP_MS),
  });
  if (res.status === 401) throw new NotConnected();
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Acadence resumes answered ${res.status}`);
  return res.json();
};

/** The resume versions this person saved in Resume Lab (without their text). */
export const listResumes = (token) => getResumes(token);

/** One saved resume with its text and job description, or null if it's gone. */
export const getResume = (token, id) => getResumes(token, `/${encodeURIComponent(id)}`);

/**
 * Counts a finished interview towards the person's Acadence points and streak.
 * Returns the points earned. Never throws: the interview is saved either way.
 */
export const recordInterview = async (token, interviewId, timezoneOffset) => {
  if (!ssoEnabled() || !token) return 0;
  const report = fetch(`${env.ACADENCE_API_URL}/api/activity`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'X-Timezone-Offset': String(Number(timezoneOffset) || 0),
    },
    body: JSON.stringify({ eventId: String(interviewId) }),
    signal: AbortSignal.timeout(WAKE_UP_MS),
  })
    .then(async (res) => (res.ok ? (await res.json()).pointsAwarded || 0 : 0))
    .catch((error) => {
      console.error('Could not tell Acadence about the interview:', error.message);
      return 0;
    });
  // After the wait the report still goes on, so the points arrive even if they can't be shown now
  return Promise.race([report, new Promise((resolve) => setTimeout(resolve, POINTS_WAIT_MS, 0).unref())]);
};
