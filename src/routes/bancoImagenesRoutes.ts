import express from 'express';
import multer from 'multer';

import cloudinary from '../config/cloudinary';

const router = express.Router();
// middleware/uploadVacantes.ts

import { storageVacantes } from '../config/cloudinary';

const uploadVacantes = multer({
  storage: storageVacantes,
  limits: { fileSize: 5 * 1024 * 1024 },
});



// ✅ SUBIR imagen directamente a Cloudinary (sotram/vacantes)
router.post('/', uploadVacantes.single('file'), async (req, res) => {
  try {
    const file = req.file as Express.Multer.File & { path?: string };

    if (!file) {
      return res.status(400).json({ error: 'No se recibió ningún archivo' });
    }

    return res.status(200).json({
      message: 'Imagen subida correctamente a Cloudinary',
      file: {
        url: (file as any).path,
        public_id: (file as any).filename,
      },
    });
  } catch (error) {
    console.error('❌ Error al subir imagen:', error);
    return res.status(500).json({
      error: 'Error al subir imagen',
      message: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
});

// ✅ LISTAR imágenes de la carpeta "sotram" en Cloudinary
router.get('/', async (req, res) => {
  try {
    console.log('📋 Listando imágenes de Cloudinary...');
    
    const result = await cloudinary.api.resources({
      type: 'upload',
      prefix: 'sotram/vacantes',
      max_results: 100,
    });

    const imagenes = result.resources.map((img: any) => ({
      url: img.secure_url,
      public_id: img.public_id,
      created_at: img.created_at,
      format: img.format,
      width: img.width,
      height: img.height,
      bytes: img.bytes
    }));

    console.log(`✅ ${imagenes.length} imágenes encontradas`);
    res.json({ imagenes });
  } catch (err) {
    console.error('❌ Error al listar imágenes:', err);
    res.status(500).json({ 
      error: 'No se pudieron listar las imágenes',
      details: err instanceof Error ? err.message : 'Error desconocido'
    });
  }
});

// ✅ ELIMINAR una imagen por su public_id
router.delete('/:public_id', async (req, res) => {
  const publicId = decodeURIComponent(req.params.public_id);
  
  
  try {
    console.log('🗑️ Eliminando imagen:', publicId);
    
    const result = await cloudinary.uploader.destroy(publicId);
    
    if (result.result !== 'ok') {
      console.error('❌ Cloudinary no pudo eliminar:', result);
      return res.status(404).json({ 
        error: 'No se pudo eliminar la imagen',
        details: result
      });
    }

    console.log('✅ Imagen eliminada exitosamente');
    res.json({ 
      message: 'Imagen eliminada correctamente',
      result 
    });
  } catch (error) {
    console.error('❌ Error al eliminar imagen:', error);
    res.status(500).json({ 
      error: 'No se pudo eliminar la imagen',
      details: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
});

// 🔧 Endpoint de prueba para debuggear
router.post('/test', (req, res) => {
  console.log('📋 Test endpoint llamado');
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('Files:', req.files);
  
  res.json({
    message: 'Test OK',
    receivedHeaders: req.headers['content-type'],
    hasBody: !!req.body,
    hasFiles: !!req.files
  });
});

export default router;