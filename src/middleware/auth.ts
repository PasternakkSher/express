import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { pool } from '../db/server';

dotenv.config();

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'access-secret';

// Расширяем Request для TypeScript, чтобы хранить user и session
export interface AuthRequest extends Request {
    user?: { id: number };
    session?: any;
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).end();
    }

    const token = authHeader.split(' ')[1];

    try {
        // Проверяем подпись токена
        const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET) as any;

        // Достаём jti и userId из payload
        const { jti, userId } = decoded;
        if (!jti || !userId) {
            return res.status(401).end();
        }

        // Проверяем, что сессия существует и не отозвана
        const [rows] = await pool.query(
            'SELECT * FROM sessions WHERE jti = ? AND user_id = ? AND revoked = FALSE',
            [jti, userId]
        );

        const sessions = rows as any[];
        if (sessions.length === 0) {
            return res.status(401).end();
        }

        // Прокидываем user и session в req
        req.user = { id: userId };
        req.session = sessions[0];

        next();
    } catch (err) {
        return res.status(401).end();
    }
}
