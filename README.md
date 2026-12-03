# Mi Ruta API

API REST modular para consultar y administrar rutas, paradas, unidades, horarios, usuarios y reportes del transporte local. El proyecto conserva tres versiones del mismo API para comparar las formas de persistencia vistas en clase:

| Versión | Persistencia | Base URL |
| --- | --- | --- |
| V1 | Archivos JSON en `src/data` | `/api/v1` |
| V2 | Driver oficial de MongoDB | `/api/v2` |
| V3 | Modelos y validación de Mongoose | `/api/v3` |

Las tres versiones exponen los seis recursos con las mismas reglas de validación y operaciones. V2 y V3 usan las colecciones del mismo servidor y base de datos configurados para el proyecto. V1 es independiente y no copia sus archivos a MongoDB.

## Requisitos e inicio

1. Instala Node.js 20.19 o posterior y asegúrate de que MongoDB esté iniciado en tu equipo.
2. Desde esta carpeta, instala las dependencias con `npm install`.
3. Copia `.env.example` a `.env` si necesitas cambiar la configuración. Los valores predeterminados son:

   ```env
   MONGODB_URI=mongodb://localhost:27017
   MONGODB_NAME=mi-ruta-api
   PORT=3001
   HOST=0.0.0.0
   ```

4. Desde la carpeta `miruta-api`, inicia en modo de desarrollo con `npm run dev`, o normalmente con `npm start`. Si tu terminal está en `C:\CopilotMiRuta`, primero ejecuta:

   ```bat
   cd /d C:\CopilotMiRuta\miruta-api
   npm run dev
   ```

   El error `ENOENT ... C:\CopilotMiRuta\package.json` aparece porque la carpeta raíz no contiene el `package.json`; npm debe ejecutarse dentro de `miruta-api`.
5. Abre `http://localhost:3001` para consultar y administrar los recursos desde la interfaz visual. Selecciona una versión y un recurso para listar, crear, editar o eliminar registros; también puedes desactivar registros activos y resolver reportes.

El servidor verifica las conexiones al driver oficial y a Mongoose antes de empezar a escuchar. Si MongoDB no está disponible, informa el error y no inicia parcialmente.

## Recursos y operaciones

Los recursos disponibles en cada versión son:

* `rutas`: nombre, origen, destino, tarifa y estado.
* `paradas`: nombre, ruta, orden y estado.
* `unidades`: placa, modelo, capacidad, ruta asignada y estado.
* `horarios`: ruta, hora de salida, día y estado.
* `usuarios`: nombre, correo, rol y estado.
* `reportes`: usuario, ruta, tipo, descripción y estado.

Cada colección/recurso permite:

* `GET /api/vN/{recurso}`: listar y filtrar.
* `GET /api/vN/{recurso}/:id`: obtener un registro.
* `POST /api/vN/{recurso}`: crear.
* `PUT` o `PATCH /api/vN/{recurso}/:id`: actualizar los campos enviados.
* `DELETE /api/vN/{recurso}/:id`: eliminar.
* `PATCH /api/vN/{recurso}/:id/desactivar`: desactivar recursos con estado activo.
* `PATCH /api/vN/reportes/:id/resolver`: resolver un reporte.

Ejemplos:

```text
GET    /api/v1/rutas?activa=true
GET    /api/v2/paradas?rutaId=1
GET    /api/v3/reportes?estado=Pendiente
POST   /api/v2/rutas
PATCH  /api/v3/reportes/1/resolver
```

Los IDs son enteros positivos. Las paradas, unidades y horarios deben referenciar una ruta existente; los reportes deben referenciar un usuario y una ruta existentes. También se validan campos obligatorios y valores únicos como placas y correos.

## Organización

```text
src/
  app.js
  server.js
  config/                 # Conexión del driver oficial y conexión Mongoose
  data/                   # Persistencia local de la versión V1
  shared/                 # Definición de recursos, validación y rutas compartidas
  v1/services/             # Operaciones JSON
  v2/services/             # Operaciones con MongoDB Driver
  v3/models/               # Esquemas y modelos Mongoose
  v3/services/             # Operaciones con Mongoose
  public/                  # Interfaz visual y recursos estáticos
```

Los módulos de horarios, usuarios y reportes ya forman parte del mismo enrutador y contrato que rutas, paradas y unidades; se pueden probar en las tres versiones, no solamente importar como ejemplos aislados.

## Pruebas

Ejecuta `npm test` para las pruebas automatizadas.
