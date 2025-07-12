import { Router } from "express";
import { EmpresaController } from "../controllers/EmpresaController";
import { body, param } from 'express-validator'
import { handleInputErrors } from "../middleware/validation";

const router = Router()

router.post('/',
    body('nombre').notEmpty().withMessage('El nombre de la empresa es obligatorio'),
    body('logo').notEmpty().withMessage('El logo de la empresa es obligatorio'),
    body('mision').notEmpty().withMessage('La misión de la empresa es obligatoria'),
    body('vision').notEmpty().withMessage('La visión de la empresa es obligatoria'),
    body('historia').notEmpty().withMessage('La historia de la empresa es obligatoria'),
    handleInputErrors,
    EmpresaController.createData)

router.get('/',EmpresaController.getAllEmpresa)

router.get('/:id',
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
    EmpresaController.getAllEmpresaById)

router.put('/:id',
    param('id').isMongoId().withMessage('ID no válido'),
    body('nombre').notEmpty().withMessage('El nombre de la empresa es obligatorio'),
    body('logo').notEmpty().withMessage('El logo de la empresa es obligatorio'),
    body('mision').notEmpty().withMessage('La misión de la empresa es obligatoria'),
    body('vision').notEmpty().withMessage('La visión de la empresa es obligatoria'),
    body('historia').notEmpty().withMessage('La historia de la empresa es obligatoria'),
    handleInputErrors,
    EmpresaController.updateDataEmpresa)

router.delete('/:id',
    param('id').isMongoId().withMessage('ID no válido'),
    handleInputErrors,
    EmpresaController.deleteDataById)

export default router