import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';

// GET /info
export function getInfo(req: AuthRequest, res: Response) {
    res.json({ id: req.user?.id });
}
