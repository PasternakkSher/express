import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth';
import {
    uploadFile,
    listFilesController,
    getFileInfo,
    downloadFile,
    updateFileController,
    deleteFileController,
} from '../controllers/fileController';

const router = Router();

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, 'uploads'),
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    },
});
const upload = multer({ storage });

// Все роуты защищены
router.use(authenticate);

// POST /file/upload
router.post('/upload', upload.single('file'), uploadFile);

// GET /file/list
router.get('/list', listFilesController);

// GET /file/:id
router.get('/:id', getFileInfo);

// GET /file/download/:id
router.get('/download/:id', downloadFile);

// PUT /file/update/:id
router.put('/update/:id', upload.single('file'), updateFileController);

// DELETE /file/delete/:id
router.delete('/delete/:id', deleteFileController);

export default router;
