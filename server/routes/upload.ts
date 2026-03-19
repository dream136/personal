import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import fs from 'fs/promises';
import { verifyToken } from './auth.js';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images are allowed.'));
    }
  }
});

// 压缩图片
async function compressImage(inputPath: string, outputPath: string): Promise<void> {
  await sharp(inputPath)
    .resize(1920, 1080, { // 最大分辨率 1920x1080
      fit: 'inside',
      withoutEnlargement: true
    })
    .jpeg({ quality: 80, mozjpeg: true }) // JPEG 压缩质量 80%
    .png({ compressionLevel: 8 }) // PNG 压缩
    .webp({ quality: 80 }) // WebP 备选
    .toFile(outputPath);
}

// Upload single image with compression
router.post('/', verifyToken, upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const originalPath = req.file.path;
    const compressedFilename = `compressed_${req.file.filename}`;
    const compressedPath = path.join(path.dirname(originalPath), compressedFilename);

    // 压缩图片
    await compressImage(originalPath, compressedPath);

    // 删除原图，保留压缩后的
    await fs.unlink(originalPath);

    const url = `/uploads/${compressedFilename}`;
    res.json({ success: true, url, filename: compressedFilename });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

// Error handling middleware for multer
router.use((error: any, req: Request, res: Response, next: Function) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
    }
    return res.status(400).json({ error: error.message });
  }
  res.status(500).json({ error: error.message || 'Upload failed' });
});

export default router;