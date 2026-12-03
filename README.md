# Mi Ruta API

API REST e interfaz web para consultar y administrar el transporte local de Huauchinango, Puebla: rutas, paradas, unidades, horarios, usuarios y reportes.

Tecnologías: Node.js, Express 5, MongoDB, Mongoose, EJS y Bootstrap 5.

## Versiones de la API

| Versión | Persistencia | Base URL |
| --- | --- | --- |
| V1 | Archivos JSON en `src/data` | `/api/v1` |
| V2 | Driver oficial de MongoDB | `/api/v2` |
| V3 | Mongoose (modelos, esquemas y validaciones) | `/api/v3` |

La interfaz web (EJS) trabaja con la V3, es decir, guarda todo en MongoDB por medio de Mongoose.

## Requisitos

* Node.js 20.19 o posterior.
* MongoDB en ejecución (local, por ejemplo con MongoDB Compass / el servicio de Windows, o en MongoDB Atlas).

## Instalación y ejecución

```bash
npm install
copy .env.example .env      # en Linux/Mac: cp .env.example .env
npm run seed                # carga los datos de ejemplo en MongoDB
npm run dev                 # o npm start
```

Después abre `http://localhost:3001`.

Variables de entorno (`.env`):

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_NAME=mi-ruta-api
PORT=3001
HOST=0.0.0.0
```

> Los comandos se ejecutan dentro de la carpeta del proyecto (donde está `package.json`).

## Interfaz web

| Página | Descripción |
| --- | --- |
| `/` | Inicio: rutas activas con sus horarios de salida |
| `/panel` | Panel de administración con totales y reportes pendientes |
| `/rutas`, `/rutas/:id` | Lista de rutas y detalle con recorrido, horarios, unidades y reportes |
| `/paradas`, `/unidades`, `/horarios`, `/usuarios`, `/reportes` | Lista con filtros y acciones |
| `/{recurso}/nuevo` | Formulario para agregar |
| `/{recurso}/:id/editar` | Formulario para editar |
| `/explorador` | Página para probar V1, V2 y V3 desde el navegador |

Acciones de las tablas (formularios `POST`): `/{recurso}/:id/eliminar`, `/{recurso}/:id/desactivar` y `/reportes/:id/resolver`.

## Endpoints de la API

Cada recurso (`rutas`, `paradas`, `unidades`, `horarios`, `usuarios`, `reportes`) tiene en las tres versiones:

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | `/api/vN/{recurso}` | Listar (con filtros por query) |
| GET | `/api/vN/{recurso}/:id` | Consultar uno |
| POST | `/api/vN/{recurso}` | Crear |
| PUT / PATCH | `/api/vN/{recurso}/:id` | Actualizar |
| PATCH | `/api/vN/{recurso}/:id/desactivar` | Desactivar (todos menos reportes) |
| PATCH | `/api/vN/reportes/:id/resolver` | Marcar reporte como resuelto |
| DELETE | `/api/vN/{recurso}/:id` | Eliminar |

Extra en V3: `GET /api/v3/rutas/:id/detalle` devuelve la ruta con sus paradas, unidades, horarios y reportes.

Filtros: `rutas?nombre=&activa=`, `paradas?nombre=&rutaId=&activa=`, `unidades?placa=&rutaId=&activa=`, `horarios?rutaId=&dia=&activa=`, `usuarios?nombre=&correo=&rol=&activo=`, `reportes?usuarioId=&rutaId=&tipo=&estado=`.

Ejemplo:

```http
POST /api/v3/rutas
Content-Type: application/json

{ "nombre": "Ruta Sur", "origen": "Centro", "destino": "Colonia Sur", "tarifa": 11 }
```

Códigos de respuesta: `200` OK, `201` creado, `400` datos inválidos, `404` no encontrado, `409` duplicado o registro con dependencias, `500` error del servidor.

## Reglas de negocio (V3)

* Los IDs son enteros consecutivos (1, 2, 3...).
* No se repiten nombres de ruta, placas de unidad ni correos de usuario.
* Una ruta no puede tener dos paradas con el mismo orden.
* Paradas, unidades, horarios y reportes deben apuntar a una ruta existente; los reportes también a un usuario existente.
* No se puede eliminar una ruta con paradas, unidades, horarios o reportes, ni un usuario con reportes (se pueden desactivar).
* La hora de salida usa formato de 24 horas (`HH:MM`).

## Organización

```text
src/
  app.js                    # configuración de Express, EJS y montaje de rutas
  server.js                 # conexión a MongoDB y arranque del servidor
  config/                   # conexión con el driver oficial y con Mongoose
  middlewares/errores.js    # 404 y manejo centralizado de errores
  data/                     # datos JSON (V1 y datos de ejemplo para el seed)
  scripts/seed.js           # carga los datos de ejemplo en MongoDB
  shared/                   # validación y enrutador compartido de V1 y V2
  v1/services/              # operaciones con archivos JSON
  v2/services/              # operaciones con el driver de MongoDB
  v3/models/                # esquemas de Mongoose
  v3/services/              # lógica de negocio con Mongoose
  v3/controllers/           # controladores de la API (JSON)
  v3/controllers/web/       # controladores de la interfaz web
  v3/routes/                # rutas de la API y rutas web
  views/                    # plantillas EJS
  public/                   # CSS, JS y el explorador de la API
test/                       # pruebas con node:test
```

## Pruebas

```bash
npm test
```

La prueba de V3 usa la base `mi-ruta-api-test` y se omite si MongoDB no está encendido.
