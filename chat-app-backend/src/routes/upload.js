import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { extractText } from '../extractor.js';
import { storeDocument, getDocument } from '../db.js';

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${uuidv4()}${path.extname(file.originalname)}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.txt', '.docx', '.doc'];
    const ext = path.extname(file.originalname).toLowerCase();
    allowed.includes(ext) ? cb(null, true) : cb(new Error('Only PDF, TXT, DOCX files are allowed'));
  },
});

const router = Router();

router.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  try {
    const text = await extractText(req.file.path, req.file.originalname);
    const doc = storeDocument({
      fileId: uuidv4(),
      originalName: req.file.originalname,
      filePath: req.file.path,
      text,
    });
    res.json({ data: { fileId: doc.fileId, fileName: doc.originalName } });
  } catch (err) {
    fs.unlink(req.file.path, () => {});
    res.status(500).json({ message: err.message });
  }
});

router.get('/document/:fileId', (req, res) => {
  const doc = getDocument(req.params.fileId);
  if (!doc) return res.status(404).json({ message: 'Document not found' });
  res.json({ data: { fileId: doc.fileId, fileName: doc.originalName } });
});

export default router;
