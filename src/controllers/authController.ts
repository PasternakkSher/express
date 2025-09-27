import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { createUser, getUserByIdentifier } from '../models/userModel';
import { createSession, revokeSession, getSessionByJti } from '../models/sessionModel';
import { AuthRequest } from '../middleware/auth';
import dotenv from 'dotenv';

dotenv.config();

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'access-secret';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'refresh-secret';
const ACCESS_TOKEN_EXPIRE = '1d';
const REFRESH_TOKEN_EXPIRE = '7d'; // можно настроить по желанию

// POST /signup
export async function signup(req: Request, res: Response) {
    try {
        const { identifier, password } = req.body;
        if (!identifier || !password) return res.status(400).json({ error: 'Missing fields' });

        const existing = await getUserByIdentifier(identifier);
        if (existing) return res.status(400).json({ error: 'User already exists' });

        const password_hash = await bcrypt.hash(password, 10);
        const userId = await createUser(identifier, password_hash);

        const jti = uuidv4();
        const accessToken = jwt.sign({ userId, jti }, ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRE });
        const refreshToken = jwt.sign({ userId, jti }, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRE });

        await createSession({
            user_id: userId,
            jti,
            refresh_token: refreshToken,
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 дней
        });

        res.json({ accessToken, refreshToken });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// POST /signin
export async function signin(req: Request, res: Response) {
    try {
        const { identifier, password } = req.body;
        if (!identifier || !password) return res.status(400).json({ error: 'Missing fields' });

        const user = await getUserByIdentifier(identifier);
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

        const jti = uuidv4();
        const accessToken = jwt.sign({ userId: user.id, jti }, ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRE });
        const refreshToken = jwt.sign({ userId: user.id, jti }, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRE });

        await createSession({
            user_id: user.id!,
            jti,
            refresh_token: refreshToken,
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        res.json({ accessToken, refreshToken });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// POST /signin/new_token
export async function refreshToken(req: Request, res: Response) {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token' });

        const decoded: any = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
        const session = await getSessionByJti(decoded.jti, decoded.userId);
        if (!session) return res.status(401).json({ error: 'Invalid refresh token' });

        // Генерируем новые токены
        const newJti = uuidv4();
        const accessToken = jwt.sign({ userId: decoded.userId, jti: newJti }, ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRE });
        const newRefreshToken = jwt.sign({ userId: decoded.userId, jti: newJti }, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRE });

        // Отзываем старую сессию и создаём новую
        await revokeSession(session.id!);
        await createSession({
            user_id: decoded.userId,
            jti: newJti,
            refresh_token: newRefreshToken,
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        res.json({ accessToken, refreshToken: newRefreshToken });
    } catch (err) {
        console.error(err);
        res.status(401).json({ error: 'Invalid or expired refresh token' });
    }
}

// GET /logout
export async function logout(req: AuthRequest, res: Response) {
    try {
        if (!req.session) return res.status(400).json({ error: 'No active session' });

        await revokeSession(req.session.id);
        res.json({ message: 'Logged out' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}
