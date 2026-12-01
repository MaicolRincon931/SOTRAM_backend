import { Router } from 'express';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { v2 as cloudinary } from 'cloudinary';
import sanitizeHtml from 'sanitize-html';
import Noticia from '../models/Noticia';
import { authenticate } from '../middleware/auth';

const router = Router();
const storage = new CloudinaryStorage({ cloudinary, params: async () => ({ folder: 'sotram/noticias', resource_type: 'image' as const }) });
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024, files: 6 }, fileFilter: (_req, file, cb) => cb(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) });
const clean = (html: string) => sanitizeHtml(html, { allowedTags: ['p', 'br', 'strong', 'em', 'u', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'a'], allowedAttributes: { a: ['href'] }, allowedSchemes: ['https', 'http'] });
const validId = (id: string) => /^[a-f\d]{24}$/i.test(id);
const validImage = (url: unknown): url is string => typeof url === 'string' && /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(?:v\d+\/)?sotram\/noticias\//.test(url);

router.get('/', async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 30);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const noticias = await Noticia.find({ publicada: true }).sort({ publicadaEn: -1 }).skip((page - 1) * limit).limit(limit).select('-contenido').populate('autor', 'nombre');
  res.json(noticias);
});
router.get('/admin', authenticate, async (_req, res) => res.json(await Noticia.find().sort({ createdAt: -1 }).populate('autor', 'nombre')));
router.get('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
  const noticia = await Noticia.findOne({ _id: req.params.id, publicada: true }).populate('autor', 'nombre');
  return noticia ? res.json(noticia) : res.status(404).json({ error: 'Noticia no encontrada' });
});
router.post('/imagenes', authenticate, (req, res) => {
  upload.array('imagenes', 6)(req, res, error => {
    if (error) {
      const message = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE'
        ? 'Cada imagen debe pesar 5 MB o menos.'
        : error instanceof multer.MulterError
          ? 'Se admiten hasta seis imágenes por envío.'
          : 'No se pudo subir la imagen. Comprueba Cloudinary e inténtalo de nuevo.';
      return res.status(error instanceof multer.MulterError ? 400 : 502).json({ error: message });
    }
    const files = (req.files as Express.Multer.File[] | undefined) || [];
    if (!files.length) return res.status(400).json({ error: 'Selecciona imágenes JPG, PNG o WebP.' });
    return res.json(files.map(file => ({ url: file.path })));
  });
});
router.delete('/imagenes', authenticate, async (req, res) => {
  const imageUrl = req.body?.url;
  if (!validImage(imageUrl)) return res.status(400).json({ error: 'Imagen inválida.' });
  const parsed = new URL(imageUrl);
  const prefix = `/${cloudinary.config().cloud_name}/image/upload/`;
  if (!parsed.pathname.startsWith(prefix)) return res.status(400).json({ error: 'Imagen de otra cuenta.' });
  const path = parsed.pathname.slice(prefix.length).replace(/^v\d+\//, '');
  const publicId = path.replace(/\.(?:jpg|jpeg|png|webp)$/i, '');
  if (!/^sotram\/noticias\/[a-z\d_/-]+$/i.test(publicId)) return res.status(400).json({ error: 'Imagen inválida.' });
  if (await Noticia.exists({ $or: [{ portada: imageUrl }, { fotos: imageUrl }] })) return res.status(409).json({ error: 'La imagen todavía pertenece a una noticia.' });
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    if (result.result !== 'ok' && result.result !== 'not found') return res.status(502).json({ error: 'Cloudinary no pudo eliminar la imagen.' });
    return res.status(204).end();
  } catch {
    return res.status(502).json({ error: 'No se pudo eliminar la imagen de Cloudinary.' });
  }
});
router.post('/', authenticate, async (req, res) => {
  const { titulo, resumen, portada, fotos = [], publicada = false } = req.body;
  const contenido = clean(String(req.body.contenido || ''));
  if (typeof titulo !== 'string' || !titulo.trim() || titulo.length > 180 || typeof resumen !== 'string' || !resumen.trim() || resumen.length > 500 || !validImage(portada) || !sanitizeHtml(contenido, { allowedTags: [], allowedAttributes: {} }).trim() || !Array.isArray(fotos) || fotos.length > 5 || !fotos.every(validImage) || typeof publicada !== 'boolean') return res.status(400).json({ error: 'Datos incompletos' });
  const noticia = await Noticia.create({ titulo, resumen, contenido, portada, fotos, publicada, publicadaEn: publicada ? new Date() : undefined, autor: req.user!._id });
  return res.status(201).json(noticia);
});
router.put('/:id', authenticate, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
  const noticia = await Noticia.findById(req.params.id);
  if (!noticia) return res.status(404).json({ error: 'Noticia no encontrada' });
  const { titulo, resumen, portada, fotos, publicada } = req.body;
  if (typeof titulo !== 'string' || !titulo.trim() || titulo.length > 180 || typeof resumen !== 'string' || !resumen.trim() || resumen.length > 500 || !validImage(portada) || !Array.isArray(fotos) || fotos.length > 5 || !fotos.every(validImage) || typeof publicada !== 'boolean') return res.status(400).json({ error: 'Datos incompletos' });
  const contenido = clean(String(req.body.contenido || ''));
  if (!sanitizeHtml(contenido, { allowedTags: [], allowedAttributes: {} }).trim()) return res.status(400).json({ error: 'Contenido vacío' });
  Object.assign(noticia, { titulo, resumen, portada, fotos, contenido, publicada });
  noticia.publicadaEn = publicada ? noticia.publicadaEn || new Date() : undefined;
  await noticia.save();
  return res.json(noticia);
});
router.delete('/:id', authenticate, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
  const noticia = await Noticia.findByIdAndDelete(req.params.id);
  return noticia ? res.status(204).end() : res.status(404).json({ error: 'Noticia no encontrada' });
});
export default router;
