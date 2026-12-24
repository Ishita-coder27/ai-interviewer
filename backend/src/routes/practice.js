import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { getInsights, getWeakAnswers, retryAnswer } from '../controllers/practiceController.js';

const router = express.Router();

router.use(authMiddleware);
router.get('/insights', getInsights);
router.get('/weak', getWeakAnswers);
router.post('/retry', retryAnswer);

export default router;
