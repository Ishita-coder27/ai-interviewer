import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import User from '../models/User.js';
import { signupSchema, loginSchema } from '../validators/userValidator.js';
import { signToken } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';
import { redeemCode, ssoEnabled } from '../services/acadence.js';

const startSession = (user) => ({
  token: signToken({ id: user._id, name: user.name, email: user.email }),
  user: { id: user._id, name: user.name, email: user.email },
});

export const signup = async (req, res) => {
  try {
    const { error, value } = signupSchema.validate(req.body, { abortEarly: false });
    if (error) {
      return sendError(res, 400, 'Validation failed', error.details.map((detail) => detail.message));
    }

    const { name, email, password } = value;
    if (await User.findOne({ email })) {
      return sendError(res, 400, 'Email already exists');
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });

    return res.status(201).json(startSession(user));
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const login = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body, { abortEarly: false });
    if (error) {
      return sendError(res, 400, 'Validation failed', error.details.map((detail) => detail.message));
    }

    const { email, password } = value;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return sendError(res, 400, 'Invalid credentials');
    }

    return res.json(startSession(user));
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

// Signs in someone arriving from Acadence, creating their Voca account the first time.
export const acadenceLogin = async (req, res) => {
  try {
    if (!ssoEnabled()) return sendError(res, 503, 'Signing in with Acadence is not set up yet');
    const { code } = req.body;
    if (typeof code !== 'string' || !code) return sendError(res, 400, 'Sign-in code is required');

    const person = await redeemCode(code);
    if (!person) return sendError(res, 400, 'This sign-in link has expired. Open Voca AI from Acadence again.');

    // Acadence only sends verified emails, so an existing Voca account with the
    // same address belongs to the same person and keeps its history.
    let user =
      (await User.findOne({ acadenceId: person.id })) || (await User.findOne({ email: person.email }));
    if (!user) {
      user = await User.create({
        name: person.name,
        email: person.email,
        password: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10),
        acadenceId: person.id,
      });
    }
    user.acadenceId = person.id;
    user.acadenceToken = person.token; // reads their saved resumes, stays on this server
    await user.save();

    return res.json(startSession(user));
  } catch (err) {
    console.error('Acadence sign-in failed:', err.message);
    return sendError(res, 502, "We couldn't sign you in with Acadence. Please try again.");
  }
};
