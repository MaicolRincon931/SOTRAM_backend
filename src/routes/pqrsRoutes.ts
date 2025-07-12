import express from 'express';
import upload from '../middleware/upload';
import { createPQRS, getAllPqrs, getPqrsById } from '../controllers/PQRSController';
import { param } from 'express-validator';
import { handleInputErrors } from '../middleware/validation';
import { requireAuth } from '../middleware/requireAuth';

const router = express.Router();

router.post('/', upload.single('archivo'), createPQRS);

router.get('/', getAllPqrs )
router.get('/:id', requireAuth, param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors, getPqrsById)

export default router;