import express from 'express';
import upload from '../middleware/upload';
import { EmpresaController } from '../controllers/EmpresaController';
import { requireAuth } from '../middleware/requireAuth';

const router = express.Router();

router.get('/', EmpresaController.getAllEmpresa);
router.get('/:id', EmpresaController.getAllEmpresaById);
router.post('/', requireAuth, upload.single('logo'), EmpresaController.createData);
router.put('/:id', requireAuth, upload.single('logo'), EmpresaController.updateDataEmpresa);
router.delete('/:id', requireAuth, EmpresaController.deleteDataById);

export default router;

