  
import type { Request, Response } from "express"
import User from "../models/User"
import { generateJWT } from "../utils/jwt"


export class AuthController {
    static createAccount = async (req: Request, res: Response) => {
        try {
            const user = new User(req.body)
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
            // Comparar contraseñas directamente (sin bcrypt)
            if (user.password !== password) {
                return res.status(401).json({ error: 'Contraseña incorrecta' });
            }
            const token = generateJWT({ id: user._id });
            res.json({ token });
          
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Hubo un error en el servidor' });
        }
    };

    static logout = (_req: Request, res: Response) => {
        // Solo frontend debe borrar el token, aquí solo respondemos OK
        res.json({ message: 'Sesión cerrada' });
    };

    static check = (req: Request, res: Response) => {
        // Si el frontend tiene token válido, puede hacer un endpoint protegido para verificar
        res.json({ logged: true });
    }
}