import { Request,Response } from "express";

export const subirImagen = async (req: Request, res: Response) => {
  try {
    // @ts-ignore
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No se subió ninguna imagen' });
    }

    res.json({
      message: 'Imagen subida correctamente',
      url: file.path, // ✅ URL pública de Cloudinary
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al subir la imagen' });
  }
};
