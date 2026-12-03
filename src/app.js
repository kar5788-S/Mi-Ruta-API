import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

// V1 (archivos JSON) y V2 (driver oficial de MongoDB) usan un enrutador compartido
import { createResourceRouter } from "./shared/resource-router.js";
import { resourceNames } from "./shared/resources.js";

// V3 (Mongoose): rutas, controladores, servicios y modelos por recurso
import rutasRouterV3 from "./v3/routes/rutas.routes.js";
import paradasRouterV3 from "./v3/routes/paradas.routes.js";
import unidadesRouterV3 from "./v3/routes/unidades.routes.js";
import horariosRouterV3 from "./v3/routes/horarios.routes.js";
import usuariosRouterV3 from "./v3/routes/usuarios.routes.js";
import reportesRouterV3 from "./v3/routes/reportes.routes.js";

// Interfaz web con EJS (usa los servicios de V3)
import webRoutes from "./v3/routes/web.routes.js";
import { manejarErrores, rutaNoEncontrada } from "./middlewares/errores.js";

export const app = express();

const _nombreArchivo = fileURLToPath(import.meta.url);
const _nombreDirectorio = path.dirname(_nombreArchivo);

// Motor de plantillas
app.set("view engine", "ejs");
app.set("views", path.join(_nombreDirectorio, "views"));

// Archivos estáticos (css, js, imágenes)
app.use(express.static(path.join(_nombreDirectorio, "public"), { index: false }));
// Bootstrap se sirve desde node_modules para que la interfaz funcione aunque no haya internet
app.use("/vendor/bootstrap", express.static(path.join(_nombreDirectorio, "..", "node_modules", "bootstrap", "dist")));

// Lectura del cuerpo de las peticiones: formularios HTML y JSON
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Función disponible en todas las vistas para mostrar precios
app.locals.formatoMoneda = (valor) => `$${Number(valor ?? 0).toFixed(2)}`;

// ---------- API V1 y V2 ----------
for (const version of ["v1", "v2"]) {
    for (const recurso of resourceNames) {
        app.use(`/api/${version}/${recurso}`, createResourceRouter(version, recurso));
    }
}

// ---------- API V3 ----------
app.use("/api/v3/rutas", rutasRouterV3);
app.use("/api/v3/paradas", paradasRouterV3);
app.use("/api/v3/unidades", unidadesRouterV3);
app.use("/api/v3/horarios", horariosRouterV3);
app.use("/api/v3/usuarios", usuariosRouterV3);
app.use("/api/v3/reportes", reportesRouterV3);

const persistencia = { v1: "Archivos JSON", v2: "MongoDB Driver", v3: "Mongoose" };
for (const version of ["v1", "v2", "v3"]) {
    app.get(`/api/${version}`, (req, res) => {
        res.json({
            mensaje: `API ${version.toUpperCase()} disponible.`,
            persistencia: persistencia[version],
            recursos: resourceNames.map((recurso) => `/api/${version}/${recurso}`),
        });
    });
}

app.get("/api", (req, res) => {
    res.json({
        mensaje: "API Mi Ruta disponible.",
        versiones: ["/api/v1", "/api/v2", "/api/v3"],
        recomendada: "/api/v3",
        interfazWeb: "/",
    });
});

// Explorador de la API (página estática para probar V1, V2 y V3 desde el navegador)
app.get("/explorador", (req, res) => {
    res.sendFile(path.join(_nombreDirectorio, "public", "explorador.html"));
});

// ---------- Interfaz web ----------
app.use("/", webRoutes);

// ---------- Errores ----------
app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;
