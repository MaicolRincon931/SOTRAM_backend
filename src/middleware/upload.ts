import multer from 'multer';
import { storageLogo, storagePQRS } from '../config/cloudinary';
// Multer para PQRS: permite imágenes y PDFs
const uploadPQRS = multer({
    storage: storagePQRS,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB máximo
        files: 1
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/svg+xml',
            'image/webp',
            'application/pdf'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten imágenes (JPEG, PNG, SVG, WebP) o PDF.'));
        }
    }
});

// Configuración de multer para logos
const upload = multer({
    storage: storageLogo,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB máximo
        files: 1 // Solo un archivo por vez
    },
    fileFilter: (req, file, cb) => {
        console.log('📁 Archivo recibido en middleware:', {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size
        });

        // Tipos de archivo permitidos
        const allowedTypes = [
            'image/jpeg',
            'image/jpg', 
            'image/png',
            'image/svg+xml',
            'image/webp'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            console.log('✅ Tipo de archivo válido:', file.mimetype);
            cb(null, true);
        } else {
            console.log('❌ Tipo de archivo no válido:', file.mimetype);
            cb(new Error('Solo se permiten archivos de imagen (JPEG, PNG, SVG, WebP)'));
        }
    }
});

// Middleware con manejo de errores
const uploadWithErrorHandling = (req: any, res: any, next: any) => {
    const uploadSingle = upload.single('logo');
    
    uploadSingle(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            console.error('❌ Error de Multer:', err);
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ 
                    error: 'El archivo es demasiado grande. Máximo 5MB.' 
                });
            }
            if (err.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({ 
                    error: 'Solo se permite un archivo por vez.' 
                });
            }
            return res.status(400).json({ 
                error: 'Error al procesar el archivo: ' + err.message 
            });
        } else if (err) {
            console.error('❌ Error general en upload:', err);
            return res.status(400).json({ 
                error: err.message 
            });
        }
        
        // Todo OK, continuar
        next();
    });
};

// Exportar ambos: la instancia de multer y el middleware con manejo de errores
export default upload; // Para usar .single(), .array(), etc.
export { uploadWithErrorHandling, uploadPQRS }; // Para usar como middleware con manejo de errores y para PQRS