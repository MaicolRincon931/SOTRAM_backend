import { Router } from "express";
import { body, param } from 'express-validator'
import { handleInputErrors } from "../middleware/validation";
import { TrabajoController } from "../controllers/TrabajoController";
import { authenticate } from '../middleware/auth';

const router = Router()

router.post('/',
    authenticate,
    body('titulo').notEmpty().withMessage('El nombre de la vacante es obligatorio'),
    handleInputErrors,
    TrabajoController.createWork
)

router.get('/',
    TrabajoController.getAllWorks
)

router.get('/:id',
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
    TrabajoController.getWorkById
)

router.put('/:id',
    authenticate,
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
    TrabajoController.updateWork
)

router.patch('/:id',
    authenticate,
    param('id').isMongoId().withMessage('Id no válido'),
    handleInputErrors,
    TrabajoController.patchWorkState
)

router.delete('/:id',
    authenticate,
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
    TrabajoController.deleteWork
)

export default router