import type { Request, Response } from "express"
import Empresa from "../models/Empresa"


export class EmpresaController {

    static createData = async (req: Request, res: Response) => {

        const empresa = new Empresa(req.body)

        try {
            await empresa.save()
            res.send('Creando información de la empresa')
        } catch (error) {
            console.log(error)
        }

    }

    static getAllEmpresa = async (req: Request, res: Response) => {
        try {
            const empresaData = await Empresa.findOne().sort({ createdAt: -1 }); // Última empresa creada
            res.json(empresaData);
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: "Error al obtener la empresa" });
        }
    };


    static getAllEmpresaById = async (req: Request, res: Response) => {

        const { id } = req.params

        try {
            const empresaData = await Empresa.findById(id)

            if (!empresaData) {
                const error = new Error('Información no encontrada')
                return res.status(404).json({ error: error.message })
            }

            res.json(empresaData)
        } catch (error) {
            console.log(error)
        }

    }

    static updateDataEmpresa = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            let empresaData = await Empresa.findById(id);
            if (!empresaData) {
                const error = new Error('Información no encontrada');
                return res.status(404).json({ error: error.message });
            }

            // Si viene archivo nuevo, actualizar logo
            if (req.file) {
                empresaData.logo = req.file.filename;
            }

            // Actualizar los demás campos
            const fields = ['nombre', 'mision', 'vision', 'historia'];
            fields.forEach(field => {
                if (req.body[field]) {
                    empresaData[field] = req.body[field];
                }
            });

            await empresaData.save();
            res.json('Información actualizada');
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Error al actualizar la empresa' });
        }
    }

    static deleteDataById = async (req: Request, res: Response) => {

        const { id } = req.params

        try {
            const empresaData = await Empresa.findByIdAndDelete(id)

            if (!empresaData) {
                const error = new Error('Información no encontrada')
                return res.status(404).json({ error: error.message })
            }

            res.send('Información eliminada')
        } catch (error) {
            console.log(error)
        }

    }


}