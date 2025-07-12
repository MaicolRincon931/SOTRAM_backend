import express from 'express';
import multer from 'multer';
import path from 'path';
import { enviarSolicitudTrabajo } from '../controllers/SolicitudTrabajoController';

const router = express.Router();

// Configuración de Multer para subir solo PDF
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos PDF'), false);
  }
};

const upload = multer({ storage, fileFilter });

router.post('/', upload.single('archivo'), enviarSolicitudTrabajo);

export default router;
