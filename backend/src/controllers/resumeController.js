import { extractText } from 'unpdf';
import User from '../models/User.js';
import { listResumes, NotConnected } from '../services/acadence.js';

const MIN_TEXT = 50;

/** Saved resumes to choose from. People who didn't come from Acadence get an empty list. */
export const getSavedResumes = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('+acadenceToken');
    return res.json(await listResumes(user?.acadenceToken));
  } catch (err) {
    if (!(err instanceof NotConnected)) console.error('Saved resumes unavailable:', err.message);
    return res.json([]);
  }
};

/** Reads the text out of an uploaded PDF. The file itself is not stored. */
export const readResumePdf = async (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ message: 'Please choose a PDF file' });
  }
  try {
    const { text } = await extractText(new Uint8Array(req.body), { mergePages: true });
    if (text.trim().length < MIN_TEXT) {
      return res.status(422).json({ message: "There's no readable text in this PDF, so it may be a scan. Try exporting it again." });
    }
    return res.json({ text: text.trim() });
  } catch {
    return res.status(422).json({ message: "This file couldn't be read as a PDF. Try exporting it again." });
  }
};
