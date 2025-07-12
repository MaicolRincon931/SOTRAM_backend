import { Request, Response } from "express";
import { transport } from "../config/nodemailer";
import dotenv from 'dotenv'

dotenv.config()

// Extendemos el tipo Request para incluir Multer
interface MulterRequest extends Request {
    file?: Express.Multer.File;
}

export const enviarSolicitudTrabajo = async (req: MulterRequest, res: Response) => {
  try {
    const { nombre, tipoIdentificacion, cedula, telefono, correo, vacante } = req.body;
    const archivo = req.file ? req.file.filename : undefined;

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; background-color: #f9fafb;">
        <h2 style="color: #179c3c; text-align: center;">Nueva Solicitud de Empleo</h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px; font-weight: bold; width: 40%;">Nombre completo:</td><td style="padding: 8px;">${nombre}</td></tr>
          <tr style="background-color: #f1f5f9;"><td style="padding: 8px; font-weight: bold;">Tipo de identificación:</td><td style="padding: 8px;">${tipoIdentificacion}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Cédula:</td><td style="padding: 8px;">${cedula}</td></tr>
          <tr style="background-color: #f1f5f9;"><td style="padding: 8px; font-weight: bold;">Teléfono:</td><td style="padding: 8px;">${telefono}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Correo:</td><td style="padding: 8px;">${correo}</td></tr>
          <tr style="background-color: #f1f5f9;"><td style="padding: 8px; font-weight: bold;">Vacante a postular:</td><td style="padding: 8px;">${vacante}</td></tr>
        </table>
        <p style="text-align: center; font-size: 12px; color: #6b7280; margin-top: 24px;">
          Este mensaje fue generado automáticamente por la página de SOTRAM.<br/>
          Si tienes dudas comunícate al área de sistemas: maicol.antonio@sotramsa.com
        </p>
      </div>
    `;

    // Enviar correo
    const info = await transport.sendMail({
      from: 'maicol.antonio@sotramsa.com',
      to: process.env.SELECCION,
      subject: `Solicitud de Empleo - ${nombre}`,
      html: htmlContent,
      attachments: archivo
        ? [
            {
              filename: archivo,
              path: `./uploads/${archivo}`,
            },
          ]
        : [],
    });

    res.status(201).json({ message: info });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al enviar la solicitud de empleo" });
  }
};
