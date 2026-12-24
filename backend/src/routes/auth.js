import express from 'express';
import { signup, login, acadenceLogin } from '../controllers/authController.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/acadence', acadenceLogin);

export default router;
