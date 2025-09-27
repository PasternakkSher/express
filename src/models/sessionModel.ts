import { sql } from 'drizzle-orm';
import { db, pool } from '../db/server';

export interface Session {
    id?: number;
    user_id: number;
    jti: string;
    refresh_token: string;
    device_info?: string;
    issued_at?: Date;
    expires_at: Date;
    revoked?: boolean;
}

export async function createSession(session: Session): Promise<number> {
    const [result] = await db.execute(sql`
        INSERT INTO sessions (user_id, jti, refresh_token, device_info, expires_at)
        VALUES (${session.user_id}, ${session.jti}, ${session.refresh_token}, ${session.device_info || null}, ${session.expires_at})
    `);
    return result.insertId;
}

export async function getSessionByJti(jti: string, userId: number): Promise<Session | null> {
    const [rows] = await pool.query(
        'SELECT * FROM sessions WHERE jti = ? AND user_id = ? AND revoked = FALSE',
        [jti, userId]
    );
    const sessions = rows as Session[];
    return sessions[0] || null;
}

export async function getSessionById(sessionId: number): Promise<Session | null> {
    const [rows] = await pool.query('SELECT * FROM sessions WHERE id = ?', [sessionId]);
    const sessions = rows as Session[];
    return sessions[0] || null;
}

export async function updateSession(sessionId: number, fields: Partial<Session>): Promise<void> {
    const setFields = Object.keys(fields)
        .map((key) => `${key} = ?`)
        .join(', ');
    const values = Object.values(fields);
    if (!setFields) return;

    await pool.query(`UPDATE sessions SET ${setFields} WHERE id = ?`, [...values, sessionId]);
}

export async function revokeSession(sessionId: number): Promise<void> {
    await pool.query('UPDATE sessions SET revoked = TRUE WHERE id = ?', [sessionId]);
}
