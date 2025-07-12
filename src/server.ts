import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { corsConfig } from './config/cors'
import { connectDB } from './config/db'
import authRouter from './routes/authRouter'
import trabajoRoutes from './routes/trabajoRoutes'
import pqrsRoutes from './routes/pqrsRoutes'
import rutaRoutes from './routes/rutaRoutes'
import morgan from 'morgan'
import path from 'path';
import bancoImagenesRoutes from './routes/bancoImagenesRoutes';
import { sessionMiddleware } from './config/session';

dotenv.config()

//Conectarse a la base de datos
connectDB()

//Instancia de express para el backend
const app = express()

app.use(cors(corsConfig))
app.use(sessionMiddleware());

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/api/banco-imagenes', bancoImagenesRoutes);

//login 
app.use(morgan('dev'))
//Para que lea los valores del body de tipo JSON
app.use(express.json())

//Routes
import empresaRoutes from './routes/empresaRoutes'
app.use('/api/empresa', empresaRoutes)
app.use('/api/trabajo', trabajoRoutes)
app.use('/api/rutas', rutaRoutes)

import solicitudTrabajoRoutes from './routes/solicitudTrabajoRoutes';
app.use('/api/solicitud-trabajo', solicitudTrabajoRoutes);
app.use('/api/pqrs', pqrsRoutes)
app.use('/api/auth', authRouter)

export default app