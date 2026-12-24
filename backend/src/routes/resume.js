import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { getSavedResumes, readResumePdf } from '../controllers/resumeController.js';

const router = express.Router();

router.get('/', authMiddleware, getSavedResumes);
router.post('/read', authMiddleware, express.raw({ type: 'application/pdf', limit: '5mb' }), readResumePdf);

export default router;
