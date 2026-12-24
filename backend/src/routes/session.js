import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { saveSession, getMySessions, getSession } from '../controllers/sessionController.js';

const router = express.Router();

router.post('/save', authMiddleware, saveSession);
router.get('/my', authMiddleware, getMySessions);
router.get('/:id', authMiddleware, getSession);

export default router;
