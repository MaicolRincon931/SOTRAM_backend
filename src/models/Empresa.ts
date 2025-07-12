
import mongoose, {Schema, Document} from 'mongoose'

export type EmpresaType = Document & {
    nombre : string,
    logo : string,
    mision : string
    vision : string,
    historia : string,
    contacto : string
}

const EmpresaSchema: Schema = new Schema({
    nombre : {
        type: String,
        required: true,
        trim: false
    },
    logo : {
        type: String,
        required: true,
        trim: false
    },
    mision : {
        type: String,
        required: true,
        trim: false
    },
    vision : {
        type: String,
        required: true,
        trim: false
    },
    historia : {
        type: String,
        required: true,
        trim: false
    },
    contacto : {
        type: String,
        require: true,
        trim: false
    }
},{
    timestamps: true 
})

const Empresa = mongoose.model<EmpresaType>('Empresa', EmpresaSchema)
export default Empresa