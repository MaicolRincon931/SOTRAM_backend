// En tu archivo utils/jwt.ts
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';

interface JWTPayload {
    id: string | ObjectId;
}

export const generateJWT = (payload: JWTPayload) => {
    const token = jwt.sign(
        { id: payload.id.toString() }, // Convertir a string aquí
        process.env.JWT_SECRET || 'tu-secret-key',
        { expiresIn: '50m' }
    );
    return token;
};