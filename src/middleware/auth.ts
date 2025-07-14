import { Request, Response, NextFunction } from "express";
import jwt from 'jsonwebtoken'
import User, { IUser } from "../models/User";

declare global {
        namespace Express {
                interface Request {
                        user?: IUser
                }
        }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    
    console.log('🔐 HEADER RECIBIDO:', req.headers.authorization);

    const bearer = req.headers.authorization;
    if (!bearer || !bearer.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No autorizado' });
    }
    const token = bearer.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!);
        if (typeof decoded === 'object' && (decoded as any).id) {
            const user = await User.findById((decoded as any).id).select('_id');
            if (user) {
                req.user = user;
                return next();
            } else {
                return res.status(401).json({ error: 'Token no válido' });
            }
        } else {
            return res.status(401).json({ error: 'Token no válido' });
        }
    } catch (error) {
        return res.status(401).json({ error: 'Token no válido' });
    }
};