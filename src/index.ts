import colors from 'colors'


import server from './server'

import fs from 'fs';
import path from 'path';

// Ruta absoluta a la carpeta uploads y uploads/vacantes
const uploadsDir = path.join(__dirname, '../uploads');
const vacantesDir = path.join(uploadsDir, 'vacantes');

// Crear carpeta uploads si no existe
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
    console.log('📁 Carpeta "uploads" creada');
}

// Crear carpeta uploads/vacantes si no existe
if (!fs.existsSync(vacantesDir)) {
    fs.mkdirSync(vacantesDir);
    console.log('📁 Carpeta "uploads/vacantes" creada');
}


const port = process.env.PORT || 3000


server.listen(port, () => {
    console.log(colors.cyan.bold(`REST API funcionado en el puerto ${port}`))
})