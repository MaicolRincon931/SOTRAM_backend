import session from 'express-session';
import MongoStore from 'connect-mongo';
import dotenv from 'dotenv';
dotenv.config();

export function sessionMiddleware() {
  return session({
    secret: process.env.SESSION_SECRET || 'sotramsecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // ✅ importante en producción
      sameSite: 'none', // ✅ OBLIGATORIO para que funcione entre dominios
      maxAge: 1000 * 60 * 60 * 24, // 1 día
    },
    store: MongoStore.create({
      mongoUrl: process.env.DATABASE_URL!,
      collectionName: 'sessions',
    }),
  });
}
