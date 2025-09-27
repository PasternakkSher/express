import { Response } from 'express';
import path from 'path';
import fs from 'fs';
import { AuthRequest } from '../middleware/auth';
import * as fileModel from '../models/fileModel'; // импортируем всё как fileModel

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// POST /file/upload
export async function uploadFile(req: AuthRequest, res: Response) {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        const fileId = await fileModel.createFile({
            userId: req.user!.id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            extension: path.extname(req.file.originalname),
            mimeType: req.file.mimetype,
            size: req.file.size,
        });

        res.json({ id: fileId, message: 'File uploaded' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Upload failed' });
    }
}

// GET /file/list
export async function listFilesController(req: AuthRequest, res: Response) {
    console.log('file list');
    try {
        const page = parseInt(req.query.page as string) || 1;
        const list_size = parseInt(req.query.list_size as string) || 10;
        const offset = (page - 1) * list_size;

        const result = await fileModel.listFiles(req.user!.id, list_size, offset);
        res.json({ files: result.files, total: result.total, page, list_size });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Cannot list files' });
    }
}

// GET /file/:id
export async function getFileInfo(req: AuthRequest, res: Response) {
    try {
        const fileId = parseInt(req.params.id);
        const file = await fileModel.getFileById(fileId, req.user!.id);
        if (!file) return res.status(404).json({ error: 'File not found' });

        res.json(file);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error fetching file info' });
    }
}

// GET /file/download/:id
export async function downloadFile(req: AuthRequest, res: Response) {
    try {
        const fileId = parseInt(req.params.id);
        const file = await fileModel.getFileById(fileId, req.user!.id);
        if (!file) return res.status(404).json({ error: 'File not found' });

        const filePath = path.join(UPLOAD_DIR, file.filename);
        res.download(filePath, file.originalName);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Download failed' });
    }
}

// PUT /file/update/:id
export async function updateFileController(req: AuthRequest, res: Response) {
    try {
        const fileId = parseInt(req.params.id);
        const oldFile = await fileModel.getFileById(fileId, req.user!.id);
        if (!oldFile) return res.status(404).json({ error: 'File not found' });
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        // Удаляем старый файл
        fs.unlinkSync(path.join(UPLOAD_DIR, oldFile.filename));

        // Обновляем запись в базе
        await fileModel.updateFile(fileId, req.user!.id, {
            filename: req.file.filename,
            originalName: req.file.originalname,
            extension: path.extname(req.file.originalname),
            mimeType: req.file.mimetype,
            size: req.file.size,
        });

        res.json({ message: 'File updated' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Update failed' });
    }
}

// DELETE /file/delete/:id
export async function deleteFileController(req: AuthRequest, res: Response) {
    try {
        const fileId = parseInt(req.params.id);
        const file = await fileModel.getFileById(fileId, req.user!.id);
        if (!file) return res.status(404).json({ error: 'File not found' });

        fs.unlinkSync(path.join(UPLOAD_DIR, file.filename));
        await fileModel.deleteFile(fileId, req.user!.id);

        res.json({ message: 'File deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Delete failed' });
    }
}
