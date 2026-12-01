# SOTRAM — backend

API REST de SOTRAM creada con Express y TypeScript. Gestiona autenticación, información de la empresa, rutas, vacantes, PQRS, solicitudes de trabajo y banco de imágenes. Usa MongoDB con Mongoose para los datos, Cloudinary para archivos e imágenes y Nodemailer para correo.

## Estructura

```text
src/
├── index.ts          # Inicia HTTP y prepara uploads/
├── server.ts         # Configura Express, CORS, middleware y rutas /api
├── routes/           # Endpoints por recurso
├── controllers/      # Lógica de las solicitudes
├── models/           # Modelos de MongoDB
├── config/           # MongoDB, Cloudinary, correo, sesiones y CORS
├── middleware/       # Autenticación, validación y cargas
├── utils/            # Utilidades, incluido JWT
└── types/            # Tipos adicionales
uploads/              # Archivos locales servidos bajo /uploads
```

`server.ts` monta `/api/auth`, `/api/empresa`, `/api/rutas`, `/api/trabajo`, `/api/pqrs`, `/api/solicitud-trabajo`, `/api/banco-imagenes` y `/api/noticias`. Noticias permite leer las publicadas sin cuenta; `GET /api/noticias/admin`, `POST /api/noticias`, `PUT /api/noticias/:id`, `PATCH /api/noticias/:id/estado` (publicar o pasar a borrador), `DELETE /api/noticias/:id` y `POST /api/noticias/imagenes` requieren token Bearer. La lista pública admite `limit` y `page`. La lectura de rutas y vacantes es pública; sus operaciones de escritura usan autenticación. Consulta `src/routes/` para los métodos y controles concretos. `src/routes/sotramRoutes.ts` existe, pero no está montado en el servidor.
`DELETE /api/noticias/imagenes` permite retirar imágenes aún no asociadas a una noticia; responde 409 si la imagen sigue en uso. Al eliminar una noticia también se borran sus imágenes de Cloudinary. El contenido HTML se limpia en el servidor: los `<div>` que genera el editor se guardan como párrafos y solo se admiten negrita, cursiva, subrayado, títulos, listas, citas y enlaces. Si el panel muestra que la API de noticias no está disponible (404), el servidor desplegado no tiene esta versión: vuelve a desplegar el backend.

## Desarrollo

Requiere Node.js, npm, MongoDB accesible y credenciales de Cloudinary. En este directorio:

```bash
npm install
npm run dev
```

No hay lockfile versionado. `npm run dev` utiliza nodemon y ts-node; `npm run build` compila a `dist/` y `npm start` ejecuta esa compilación. El puerto predeterminado es `3000`.

Configura las variables en el entorno o en un `.env` local privado:

```dotenv
PORT=3000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=mongodb://localhost:27017/sotram
CLOUDINARY_CLOUD_NAME=nombre-de-tu-nube
CLOUDINARY_API_KEY=tu-clave
CLOUDINARY_API_SECRET=tu-secreto
JWT_SECRET=un-secreto-propio
SESSION_SECRET=otro-secreto-propio
# Para envío de correo:
SMTP_HOST=servidor-smtp
SMTP_PORT=587
SMTP_USER=usuario
SMTP_PASS=contrasena
PQRS=destino-pqrs
SELECCION=destino-solicitudes
```

Sustituye los ejemplos por valores reales mediante un medio seguro. `DATABASE_URL` conecta MongoDB al iniciar. Cloudinary exige sus tres variables y detiene el proceso cuando faltan. `FRONTEND_URL` define el origen CORS permitido. `JWT_SECRET` es obligatorio al iniciar; las contraseñas antiguas en texto plano se convierten a hash tras un login correcto. La creación de cuentas exige una cuenta autenticada. Las variables SMTP y los destinatarios se usan en las funciones de correo.

## Flujo de datos

El frontend llama a `/api/...`. Express aplica CORS y middleware y dirige cada solicitud al controlador correspondiente. Los controladores consultan o modifican modelos en MongoDB; las cargas pueden pasar por Cloudinary y los envíos de formularios por SMTP. Los archivos locales de `uploads/` se sirven en `/uploads`.

## Comprobaciones conocidas

`npm run build` compila el backend. `npm test` ejecuta una prueba aislada de lectura pública, autorización y limpieza del contenido de Noticias. La ejecución completa con MongoDB y Cloudinary requiere configurar las credenciales y comprobar sus servicios.
