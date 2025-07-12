
import type { Request, Response } from "express"
import Trabajo from "../models/Trabajo"

export class TrabajoController {

    static createWork = async (req: Request, res: Response) => {

        const trabajo = new Trabajo(req.body)

        try {

            await trabajo.save()
            res.send('La vacante ha sido registrada')

        } catch (error) {
            console.log(error)
        }
    }

    static getAllWorks = async (req: Request, res: Response) => {
        try {

            const works = await Trabajo.find({})
            res.json(works)

        } catch (error) {
            console.log(error)
        }
    }

    static getWorkById = async (req: Request, res: Response) => {

        const { id } = req.params

        try {

            const work = await Trabajo.findById(id)

            if (!work) {
                const error = new Error('Vacante no encontrada')
                return res.status(404).json({ error: error.message })
            }

            res.json(work)

        } catch (error) {
            console.log(error)
        }
    }

    static updateWork = async (req: Request, res: Response) => {

        const { id } = req.params

        try {
            const work = await Trabajo.findByIdAndUpdate(id, req.body)

            if (!work) {
                const error = new Error('Información no encontrada')
                return res.status(404).json({ error: error.message })
            }
            await work.save()

            res.json('Vacante actualizada')

        } catch (error) {
            console.log(error)
        }

    }

    static patchWorkState = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { activo } = req.body;

        try {
            const work = await Trabajo.findByIdAndUpdate(
                id,
                { activo },
                { new: true } // para que devuelva el documento actualizado
            );

            if (!work) {
                return res.status(404).json({ error: 'Vacante no encontrada' });
            }

            res.json({
                message: 'Estado actualizado correctamente',
                trabajo: work,
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al actualizar el estado' });
        }
    };

    static deleteWork = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const work = await Trabajo.findByIdAndDelete(id);
            if (!work) {
                return res.status(404).json({ error: 'Vacante no encontrada' });
            }
            res.json({ message: 'Vacante eliminada' });
        } catch (error) {
            res.status(500).json({ error: 'Error al eliminar la vacante' });
        }
    }
}