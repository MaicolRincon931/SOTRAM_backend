

import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { body } from "express-validator";
import { handleInputErrors } from "../middleware/validation";

const router = Router()

router.get('/check', AuthController.check);
   
router.post('/create-account', 
    body('nombre').notEmpty().withMessage('El nombre no puede ir vacio'),
    body('password').notEmpty().withMessage('El password no puede ir vacio'),
    body('email').isEmail().withMessage('Email no válido'),
    handleInputErrors,
    AuthController.createAccount)


router.post('/login', 
    body('password').notEmpty().withMessage('El password no puede ir vacio'),
    body('email').isEmail().withMessage('Email no válido'),
    handleInputErrors,
    AuthController.login
);

router.post('/logout', AuthController.logout);

export default router