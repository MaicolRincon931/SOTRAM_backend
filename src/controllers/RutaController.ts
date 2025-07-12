import type { Request, Response } from "express"
import Ruta from "../models/Ruta"


export class RutaController {

    static createRoute = async (req: Request, res:Response) => {
       const ruta = new Ruta(req.body)

       try{

        await ruta.save()
        res.send('La ruta ha sido registrada')

       }catch(error){
        console.log(error)
       }
    }

    static getAllRoutes = async (req: Request, res: Response) => {
        try {

            const routes = await Ruta.find({})
            res.json(routes)

        } catch (error) {
            console.log(error)
        }
    }

     static getRouteById = async (req: Request, res: Response) => {

        const { id } = req.params

        try {

            const route = await Ruta.findById(id)

            if (!route) {
                const error = new Error('Ruta no encontrada')
                return res.status(404).json({ error: error.message })
            }

            res.json(route)

        } catch (error) {
            console.log(error)
        }
    }

    static updateRoute = async (req: Request, res: Response) => {

        const { id } = req.params

        try {
            const route = await Ruta.findByIdAndUpdate(id, req.body)

            if (!route) {
                const error = new Error('Ruta no encontrada')
                return res.status(404).json({ error: error.message })
            }
            await route.save()

            res.json('Ruta actualizada')

        } catch (error) {
            console.log(error)
        }

    }

    static patchRouteState = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { activo } = req.body;

        try {
            const route = await Ruta.findByIdAndUpdate(
                id,
                { activo },
                { new: true } // para que devuelva el documento actualizado
            );

            if (!route) {
                return res.status(404).json({ error: 'Ruta no encontrada' });
            }

            res.json({
                message: 'Estado actualizado correctamente',
                trabajo: route,
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al actualizar el estado' });
        }
    };


    static deleteRoute = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const route = await Ruta.findById(id);

        if (!route) {
            return res.status(404).json({ error: "Ruta no encontrada" });
        }

        await route.deleteOne();

        res.json({ message: "Ruta eliminada correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al eliminar la ruta" });
    }
};


    

}