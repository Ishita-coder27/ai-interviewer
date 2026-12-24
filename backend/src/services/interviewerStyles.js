// How the interviewer behaves. The page shows the names; these lines go to the AI.
const STYLES = {
  friendly: 'You are a warm, patient mentor. Be encouraging, but still honest about what is missing.',
  senior: 'You are a demanding senior engineer. Be direct, question vague claims, and care about trade-offs and edge cases.',
  manager: 'You are a hiring manager. Care about ownership, impact, teamwork and clear communication more than fine technical detail.',
};

export const styleId = (id) => (Object.hasOwn(STYLES, id) ? id : 'friendly');
export const styleTone = (id) => STYLES[styleId(id)];

// What each round is really about, so an HR round never turns into a tech quiz.
const ROUNDS = {
  frontend: 'frontend developer',
  backend: 'backend developer',
  fullstack: 'full stack developer',
  dsa: 'data structures and algorithms round, where the candidate explains the approach and its complexity out loud without writing code,',
  system: 'system design round',
  hr: 'HR round with only behavioural questions (teamwork, conflict, motivation, failure, strengths) and no technical ones,',
};

export const roundName = (role) => ROUNDS[role] || role || 'full stack developer';
