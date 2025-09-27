import { pool } from "../db/server";

export interface User {
    id?: number;
    identifier: string; // email или телефон
    password_hash: string;
    created_at?: Date;
}

export async function createUser(identifier: string, password_hash: string): Promise<number> {
    const [result] = await pool.query(
        'INSERT INTO users (identifier, password_hash) VALUES (?, ?)',
        [identifier, password_hash]
    );
    const insertResult: any = result;
    return insertResult.insertId;
}

export async function getUserByIdentifier(identifier: string): Promise<User | null> {
    const [rows] = await pool.query('SELECT * FROM users WHERE identifier = ?', [identifier]);
    const users = rows as User[];
    return users[0] || null;
}

export async function getUserById(id: number): Promise<User | null> {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    const users = rows as User[];
    return users[0] || null;
}
