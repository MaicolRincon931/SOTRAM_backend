import express from 'express';
import upload from '../middleware/upload';
import { EmpresaController } from '../controllers/EmpresaController';


const router = express.Router();

router.get('/', EmpresaController.getAllEmpresa);
router.get('/:id', EmpresaController.getAllEmpresaById);
router.post('/',  upload.single('logo'), EmpresaController.createData);
router.put('/:id', upload.single('logo'), EmpresaController.updateDataEmpresa);
router.delete('/:id',EmpresaController.deleteDataById);

export default router;

