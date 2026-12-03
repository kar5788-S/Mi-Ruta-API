import test from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";

async function iniciarServidor(t) {
  const server = app.listen(0);
  t.after(() => {
    server.closeAllConnections();
    return new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });
  await new Promise((resolve) => server.once("listening", resolve));
  return `http://127.0.0.1:${server.address().port}`;
}

test("expone los recursos de V1 y el explorador de la API", async (t) => {
  const baseUrl = await iniciarServidor(t);
  const resources = ["rutas", "paradas", "unidades", "horarios", "usuarios", "reportes"];
  const [explorador, script, ...respuestas] = await Promise.all([
    fetch(`${baseUrl}/explorador`),
    fetch(`${baseUrl}/js/app.js`),
    ...resources.map((resource) => fetch(`${baseUrl}/api/v1/${resource}`)),
  ]);
  const rutas = await respuestas[0].json();
  const html = await explorador.text();

  assert.equal(rutas.total, 3);
  assert.equal(explorador.status, 200);
  assert.equal(script.status, 200);
  assert.match(html, /Explorador/);
  assert.ok(respuestas.every((response) => response.status === 200));
});

test("responde 404 en JSON para rutas de la API que no existen", async (t) => {
  const baseUrl = await iniciarServidor(t);
  const respuesta = await fetch(`${baseUrl}/api/v3/no-existe`);
  assert.equal(respuesta.status, 404);
  assert.match((await respuesta.json()).mensaje, /No existe la ruta/);
});

test("valida el ID antes de consultar MongoDB en V3", async (t) => {
  const baseUrl = await iniciarServidor(t);
  const respuesta = await fetch(`${baseUrl}/api/v3/rutas/abc`);
  assert.equal(respuesta.status, 400);
});
