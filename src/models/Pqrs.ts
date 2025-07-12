import mongoose, { Schema, Document } from 'mongoose';

export type PqrsType = Document & {
  tipo: string;
  nombre: string;
  correo: string;
  numero: string;
  asunto: string;
  descripcion: string;
  archivo?: string;
  createdAt?: Date; 
  updateAt?: Date
};

const PqrsSchema: Schema = new Schema(
  {
    tipo: {
      type: String,
      required: true,
      trim: false,
    },
    nombre: {
      type: String,
      required: true,
      trim: false,
    },
    correo: {
      type: String,
      required: true,
      trim: false,
    },
    numero: {
      type: String,
      required: true,
      trim: false,
    },
    asunto: {
      type: String,
      required: true,
      trim: false,
    },
    descripcion: {
      type: String,
      required: true, 
      trim: false,
    },
    archivo: {
      type: String,
    },
  },
  {
    timestamps: true, 
  }
);

const PQRS = mongoose.model<PqrsType>('PQRS', PqrsSchema);
export default PQRS;
