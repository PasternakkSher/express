import dotenv from 'dotenv';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

dotenv.config();

export const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'secret',
    database: process.env.DB_NAME || 'file_service',
    waitForConnections: true,
    connectionLimit: 10,
});

await pool.query('SELECT version()');

console.log('✅ Database connected');

export const db = drizzle({ client: pool });

await db.execute(sql`SELECT version()`);

console.log('✅ Drizzle Database initialized');
