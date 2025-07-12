import mongoose, {Schema, Document} from 'mongoose'


export type TrabajoType = Document & {
    titulo: string,
    descripcion: string,
    requisitos: string[],
    imagen: string,
    activo : boolean
}

const TrabajoSchema = new Schema ({
    titulo: {
        type: String,
        require: true,
        trim: false
    },
    descripcion: {
        type: String,
        trim: false
    },
    requisitos: {
        type: [String],
        trim: false
    },
    imagen: {
        type: String,
        trim: false
    },
    activo: {
        type: Boolean,
        require: true,
        trim: false
    }
})

const Trabajo = mongoose.model<TrabajoType>('Trabajo', TrabajoSchema)

export default Trabajo