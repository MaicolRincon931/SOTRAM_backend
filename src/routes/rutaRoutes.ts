

import { Router } from "express";
import { body, param } from 'express-validator'
import { handleInputErrors } from "../middleware/validation";
import { RutaController } from "../controllers/RutaController";
import { authenticate } from '../middleware/auth';

const router = Router()

router.post('/',
    authenticate,
    body('salida').notEmpty().withMessage('La salida es obligatoria'),
    body('destino').notEmpty().withMessage('El destino es obligatorio'),
    body('horario').notEmpty().withMessage('El horario es obligatoria'),
    body('tarifa').notEmpty().withMessage('La tarifa es obligatoria'),
    body('horario').notEmpty().withMessage('El horario es obligatoria'),
    handleInputErrors,
    RutaController.createRoute
)

router.get('/',
    RutaController.getAllRoutes
)

router.get('/:id',
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
   RutaController.getRouteById
)

router.delete('/:id',
    authenticate,
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
   RutaController.deleteRoute
)

router.put('/:id',
    authenticate,
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
    RutaController.updateRoute
)

router.patch('/:id',
    authenticate,
    param('id').isMongoId().withMessage('Id no válido'),
    handleInputErrors,
    RutaController.patchRouteState
)

export default router