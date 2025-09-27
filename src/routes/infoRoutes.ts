import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /info — возвращает id пользователя
router.get('/', authenticate, (req: AuthRequest, res: Response) => {
    res.json({ id: req.user?.id });
});

export default router;
