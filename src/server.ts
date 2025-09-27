import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { register } from 'tsx/esm/api';

import authRoutes from './routes/authRoutes';
import fileRoutes from './routes/fileRoutes';
import infoRoutes from './routes/infoRoutes';

register();

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// === Ensure uploads folder exists ===
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    console.log(`Created uploads directory at: ${UPLOAD_DIR}`);
}

// === Middleware ===
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true }));

// === Routes ===
app.use('/auth', authRoutes);

app.use('/file', fileRoutes);
app.use('/info', infoRoutes);

// === Start server ===
(async () => {
    try {
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('❌ Failed to initialize database:', err);
        process.exit(1);
    }
})();
