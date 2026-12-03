import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createResourceRouter } from "./shared/resource-router.js";
import { resourceNames } from "./shared/resources.js";

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json());
app.use(express.static(path.join(currentDirectory, "public")));

for (const version of ["v1", "v2", "v3"]) {
  for (const resource of resourceNames) {
    app.use(`/api/${version}/${resource}`, createResourceRouter(version, resource));
  }
  app.get(`/api/${version}`, (_req, res) => {
    res.json({
      mensaje: `API ${version.toUpperCase()} disponible.`,
      persistencia: version === "v1" ? "archivos JSON" : version === "v2" ? "MongoDB Driver" : "Mongoose",
      recursos: resourceNames.map((name) => `/api/${version}/${name}`),
    });
  });
}

app.get("/api", (_req, res) => {
  res.json({
    mensaje: "API Mi Ruta disponible.",
    versiones: ["/api/v1", "/api/v2", "/api/v3"],
    interfaz: "/",
  });
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(currentDirectory, "public", "index.html"));
});

app.use((req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada." });
});

app.use((err, req, res, _next) => {
  console.error(err);
  const statusCode = err.statusCode
    || err.status
    || (err.code === 11000 ? 409 : 0)
    || (err.name === "ValidationError" || err.name === "CastError" ? 400 : 500);
  res.status(statusCode).json({
    mensaje: err.code === 11000
      ? "Ya existe un registro con un valor único duplicado."
      : err.message || "Error interno del servidor.",
  });
});

export { app };
export default app;
