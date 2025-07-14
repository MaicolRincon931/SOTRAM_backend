import type { Request, Response } from "express"
import Empresa from "../models/Empresa"
import cloudinary from '../config/cloudinary';
import fs from 'fs';

export class EmpresaController {

    static createData = async (req: Request, res: Response) => {
        const empresa = new Empresa(req.body)

        try {
            await empresa.save()
            res.send('Creando información de la empresa')
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: 'Error al crear la empresa' })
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
            res.status(500).json({ error: 'Error al obtener la empresa' })
        }
    }

    static updateDataEmpresa = async (req: Request, res: Response) => {
        const { id } = req.params;

        try {
            console.log('🔍 Iniciando actualización de empresa con ID:', id);
            
            let empresaData = await Empresa.findById(id);
            if (!empresaData) {
                console.log('❌ Empresa no encontrada');
                return res.status(404).json({ error: 'Información no encontrada' });
            }

            console.log('📥 Campos recibidos:', req.body);
            console.log('📁 Archivo recibido:', req.file ? {
                originalname: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
                path: req.file.path
            } : 'No se recibió archivo');

            // Guardar el logo anterior para posible limpieza
            const logoAnterior = empresaData.logo;

            // ✅ Subir nuevo logo si viene
            if (req.file) {
                try {
                    console.log('🔄 Subiendo archivo a Cloudinary...');
                    
                    // Configurar las opciones de subida
                    const uploadOptions = {
                        folder: 'sotram',
                        public_id: undefined as string | undefined,
                        overwrite: true,
                        resource_type: 'auto' as const,
                        transformation: [
                            {
                                width: 600,
                                height: 600,
                                crop: 'limit',
                                quality: 'auto:good'
                            }
                        ]
                    };

                    // Generar un public_id único si no existe
                    if (!uploadOptions.public_id) {
                        const timestamp = Date.now();
                        const randomString = Math.random().toString(36).substring(2, 8);
                        const originalName = req.file.originalname.split('.')[0];
                        uploadOptions.public_id = `${originalName}_${timestamp}_${randomString}`;
                    }

                    const result = await cloudinary.uploader.upload(req.file.path, uploadOptions);

                    empresaData.logo = result.public_id;
                    console.log('✅ Logo subido a Cloudinary exitosamente:', {
                        public_id: result.public_id,
                        secure_url: result.secure_url,
                        bytes: result.bytes
                    });

                    // Eliminar archivo temporal
                    if (req.file.path) {
                        fs.unlink(req.file.path, (err) => {
                            if (err) console.error('⚠️ Error eliminando archivo temporal:', err);
                            else console.log('🗑️ Archivo temporal eliminado');
                        });
                    }

                    // Opcional: Eliminar logo anterior de Cloudinary si existe
                    if (logoAnterior && logoAnterior !== result.public_id) {
                        try {
                            await cloudinary.uploader.destroy(logoAnterior);
                            console.log('🗑️ Logo anterior eliminado de Cloudinary:', logoAnterior);
                        } catch (deleteError) {
                            console.error('⚠️ Error eliminando logo anterior:', deleteError);
                            // No es crítico, continuamos
                        }
                    }

                } catch (cloudErr) {
                    console.error('❌ Error al subir a Cloudinary:', cloudErr);
                    
                    // Limpiar archivo temporal en caso de error
                    if (req.file && req.file.path) {
                        fs.unlink(req.file.path, (err) => {
                            if (err) console.error('❌ Error eliminando archivo temporal tras error:', err);
                        });
                    }
                    
                    return res.status(500).json({ 
                        error: 'Error al subir el logo a Cloudinary',
                        details: cloudErr.message 
                    });
                }
            }

            // ✅ Actualizar los demás campos
            const fields = ['nombre', 'mision', 'vision', 'historia'];
            let camposActualizados = [];
            
            fields.forEach((field) => {
                if (req.body[field] !== undefined && req.body[field] !== empresaData[field]) {
                    empresaData[field] = req.body[field];
                    camposActualizados.push(field);
                }
            });

            console.log('🔄 Campos actualizados:', camposActualizados);

            // Guardar en la base de datos
            await empresaData.save();
            console.log('✅ Empresa actualizada exitosamente en la base de datos');

            res.json({ 
                message: 'Información actualizada correctamente', 
                empresa: empresaData,
                camposActualizados: camposActualizados,
                logoActualizado: !!req.file
            });

        } catch (error) {
            console.error('❌ Error general al actualizar empresa:', error);
            
            // Limpiar archivo temporal en caso de error
            if (req.file && req.file.path) {
                fs.unlink(req.file.path, (err) => {
                    if (err) console.error('❌ Error eliminando archivo temporal tras error general:', err);
                });
            }
            
            res.status(500).json({ 
                error: 'Error al actualizar la empresa',
                details: error.message,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            });
        }
    };

    static deleteDataById = async (req: Request, res: Response) => {
        const { id } = req.params

        try {
            const empresaData = await Empresa.findById(id);

            if (!empresaData) {
                const error = new Error('Información no encontrada')
                return res.status(404).json({ error: error.message })
            }

            // Eliminar logo de Cloudinary si existe
            if (empresaData.logo) {
                try {
                    await cloudinary.uploader.destroy(empresaData.logo);
                    console.log('🗑️ Logo eliminado de Cloudinary:', empresaData.logo);
                } catch (deleteError) {
                    console.error('⚠️ Error eliminando logo de Cloudinary:', deleteError);
                    // No es crítico, continuamos con la eliminación
                }
            }

            // Eliminar de la base de datos
            await Empresa.findByIdAndDelete(id);
            console.log('✅ Empresa eliminada exitosamente');

            res.json({ message: 'Información eliminada correctamente' });

        } catch (error) {
            console.error('❌ Error al eliminar empresa:', error);
            res.status(500).json({ 
                error: 'Error al eliminar la empresa',
                details: error.message 
            });
        }
    }
}