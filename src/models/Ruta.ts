import mongoose, {Schema, Document} from 'mongoose'


export type RutaType = Document & {
    salida : string,
    destino: string,
    horario: string,
    tarifa: number,
    compañia: string,
    activo: boolean
}

const RutaSchema: Schema = new Schema({
     salida : {
        type: String,
        required: true,
        trim: false
    },
     destino : {
        type: String,
        required: true,
        trim: false
    },
     horario : {
        type: String,
        required: true,
        trim: false
    },
     tarifa : {
        type: Number,
        required: true,
        trim: false
    },
    compañia : {
        type: String,
        require: true,
        trim: false
    },
     activo : {
        type: Boolean,
        required: true
    },
})

const Ruta = mongoose.model<RutaType>('Ruta', RutaSchema)
export default Ruta