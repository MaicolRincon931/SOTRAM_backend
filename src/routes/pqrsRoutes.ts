import express from 'express';
import { uploadPQRS } from '../middleware/upload';
import { createPQRS, getAllPqrs, getPqrsById } from '../controllers/PQRSController';
import { param } from 'express-validator';
import { handleInputErrors } from '../middleware/validation';

const router = express.Router();

router.post('/', uploadPQRS.single('archivo'), createPQRS);

router.get('/', getAllPqrs )
router.get('/:id', param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors, getPqrsById)

export default router;