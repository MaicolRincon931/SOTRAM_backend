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
router.post('/imagenes', authenticate, upload.array('imagenes', 6), (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) || [];
  res.json(files.map(file => ({ url: file.path })));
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
