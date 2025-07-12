import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { requireAuth } from '../middleware/requireAuth';

const router = express.Router();
const VACANTES_DIR = path.join(__dirname, '../../uploads/vacantes');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, VACANTES_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Listar imágenes
router.get('/', (req, res) => {
  fs.readdir(VACANTES_DIR, (err, files) => {
    if (err) return res.json({ imagenes: [] });
    res.json({ imagenes: files.filter(f => /\.(png|jpg|jpeg|svg)$/i.test(f)) });
  });
});

// Subir imagen
router.post('/', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No se subió archivo' });
  res.json({ filename: req.file.filename });
});

// Eliminar imagen
router.delete('/:img', requireAuth, (req, res) => {
  const filePath = path.join(VACANTES_DIR, req.params.img);
  fs.unlink(filePath, err => {
    if (err) return res.status(404).json({ error: 'No encontrada' });
    res.json({ message: 'Eliminada' });
  });
});

export default router;
