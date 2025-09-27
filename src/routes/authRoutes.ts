import { Router } from 'express';
import { signup, signin, refreshToken, logout } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

// POST /signup
router.post('/signup', signup);

// POST /signin
router.post('/signin', signin);

// POST /signin/new_token
router.post('/new_token', refreshToken);

// GET /logout (защищённый)
router.get('/logout', authenticate, logout);

export default router;
