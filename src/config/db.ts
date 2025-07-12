import mongoose from "mongoose";
import colors from 'colors'
import {exit} from 'node:process'


//Conexión a la base de datos
export const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.DATABASE_URL)

        //Obteniendo la url de conexión
        const url = `${connection.connection.host}:${connection.connection.port}`

        console.log(colors.cyan.bold(`Mongo DB conectado en: ${url}`))
    }catch(error){
        
        //console.log(error.message)
        console.log(colors.red. bold('Error al conectar Mongo DB'))
        exit(1)
    }
}