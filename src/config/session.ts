import session from 'express-session';
import MongoStore from 'connect-mongo';
import dotenv from 'dotenv';
dotenv.config();

export function sessionMiddleware() {
  const isProduction = process.env.NODE_ENV === 'production';
  return session({
    secret: process.env.SESSION_SECRET || 'sotramsecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction, // Solo true en producción (HTTPS)
      sameSite: isProduction ? 'none' : 'lax', // 'none' en prod, 'lax' en dev
      maxAge: 1000 * 60 * 60 * 24, // 1 día
    },
    store: MongoStore.create({
      mongoUrl: process.env.DATABASE_URL!,
      collectionName: 'sessions',
    }),
  });
}
