import type { Request, Response } from "express"
import User from "../models/User"
import { generateJWT } from "../utils/jwt"
import bcrypt from 'bcryptjs'

export class AuthController {
    static createAccount = async (req: Request, res: Response) => {
        try {
            const user = new User({ nombre: req.body.nombre, email: req.body.email, password: await bcrypt.hash(req.body.password, 12) })
            await user.save()

            res.send('Cuenta creada')

        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;
            const user = await User.findOne({ email });
            if (!user) {
                return res.status(401).json({ error: 'Usuario no encontrado' });
            }
            const hashed = /^\$2[aby]\$/.test(user.password);
            const matches = hashed ? await bcrypt.compare(password, user.password) : user.password === password;
            if (!matches) {
                return res.status(401).json({ error: 'Contraseña incorrecta' });
            }
            if (!hashed) {
                user.password = await bcrypt.hash(password, 12);
                await user.save();
            }
            
            // Convertir ObjectId a string
            const token = generateJWT({ id: user._id.toString() });
            res.json({ token });
          
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Hubo un error en el servidor' });
        }
    };

    static logout = (_req: Request, res: Response) => {
        res.json({ message: 'Sesión cerrada' });
    };

    static check = (req: Request, res: Response) => {
        res.json({ logged: true });
    }
}
