// Prueba el CRUD completo de V3 contra MongoDB usando una base de datos de pruebas.
// Si MongoDB no está encendido, la prueba se omite.
import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

process.env.MONGODB_NAME = "mi-ruta-api-test";
const { app } = await import("../src/app.js");
const { connectDB, closeDB } = await import("../src/config/database.mongoose.js");

let conectado = true;
try {
  await connectDB();
  await mongoose.connection.dropDatabase();
} catch {
  conectado = false;
}

test("CRUD de rutas y paradas con Mongoose", { skip: !conectado && "MongoDB no está disponible" }, async (t) => {
  const server = app.listen(0);
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.dropDatabase();
    await closeDB();
  });
  await new Promise((resolve) => server.once("listening", resolve));
  const api = `http://127.0.0.1:${server.address().port}/api/v3`;
  const enviar = (metodo, url, cuerpo) => fetch(`${api}${url}`, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });

  // Crear
  let respuesta = await enviar("POST", "/rutas", { nombre: "Ruta Prueba", origen: "A", destino: "B", tarifa: 10 });
  assert.equal(respuesta.status, 201);
  const ruta = await respuesta.json();
  assert.equal(ruta.id, 1);
  assert.equal(ruta.activa, true);

  // Validaciones
  respuesta = await enviar("POST", "/rutas", { nombre: "ruta prueba", origen: "A", destino: "B", tarifa: 10 });
  assert.equal(respuesta.status, 409);
  respuesta = await enviar("POST", "/rutas", { nombre: "Otra", tarifa: -1 });
  assert.equal(respuesta.status, 400);
  respuesta = await enviar("POST", "/paradas", { nombre: "X", rutaId: 99, orden: 1 });
  assert.equal(respuesta.status, 400);

  // Relación con paradas
  respuesta = await enviar("POST", "/paradas", { nombre: "Centro", rutaId: 1, orden: 1 });
  assert.equal(respuesta.status, 201);
  respuesta = await enviar("GET", "/rutas/1/detalle");
  const detalle = await respuesta.json();
  assert.equal(detalle.paradas.length, 1);

  // Consultar y actualizar
  respuesta = await enviar("PUT", "/rutas/1", { tarifa: 12 });
  assert.equal((await respuesta.json()).tarifa, 12);
  respuesta = await enviar("GET", "/rutas?activa=true");
  assert.equal((await respuesta.json()).total, 1);

  // No se elimina una ruta con paradas; primero se elimina la parada
  respuesta = await enviar("DELETE", "/rutas/1");
  assert.equal(respuesta.status, 409);
  respuesta = await enviar("DELETE", "/paradas/1");
  assert.equal(respuesta.status, 200);
  respuesta = await enviar("PATCH", "/rutas/1/desactivar");
  assert.equal((await respuesta.json()).datos.activa, false);
  respuesta = await enviar("DELETE", "/rutas/1");
  assert.equal(respuesta.status, 200);
  respuesta = await enviar("GET", "/rutas/1");
  assert.equal(respuesta.status, 404);
});
