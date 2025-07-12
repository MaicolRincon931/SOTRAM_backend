  
import type { Request, Response } from "express"
import User from "../models/User"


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
            // Guardar usuario en sesión
            if (req.session) {
                req.session.user = {
                    id: user._id.toString(),
                    email: user.email,
                    nombre: user.nombre,
                };
            }
            return res.json({
                message: 'Inicio de sesión exitoso',
                user: {
                    id: user._id,
                    email: user.email,
                    nombre: user.nombre,
                },
            });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Hubo un error en el servidor' });
        }
    };

    static logout = (req: Request, res: Response) => {
        if (req.session) {
            req.session.destroy(() => {
                res.clearCookie('connect.sid');
                res.json({ message: 'Sesión cerrada' });
            });
        } else {
            res.json({ message: 'Sesión cerrada' });
        }
    };
    static check = (req: Request, res: Response) => {
        if (req.session && req.session.user) {
            return res.json({ logged: true, user: req.session.user });
        }
        return res.status(401).json({ logged: false });
    }
}