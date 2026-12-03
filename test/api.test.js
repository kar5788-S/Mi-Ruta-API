import test from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";

test("expone recursos v1 y sirve la interfaz", async (t) => {
  const server = app.listen(0);
  t.after(() => {
    server.closeAllConnections();
    return new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const resources = ["rutas", "paradas", "unidades", "horarios", "usuarios", "reportes"];
  const [webResponse, scriptResponse, ...resourceResponses] = await Promise.all([
    fetch(baseUrl),
    fetch(`${baseUrl}/js/app.js`),
    ...resources.map((resource) => fetch(`${baseUrl}/api/v1/${resource}`)),
  ]);
  const apiResponse = resourceResponses[0];
  const routes = await apiResponse.json();
  const html = await webResponse.text();
  const script = await scriptResponse.text();

  assert.equal(apiResponse.status, 200);
  assert.equal(routes.total, 3);
  assert.equal(webResponse.status, 200);
  assert.equal(scriptResponse.status, 200);
  assert.match(html, /Tu ciudad/);
  assert.match(html, /id="record-dialog"/);
  assert.match(script, /function openRecordDialog/);
  assert.ok(resourceResponses.every((response) => response.status === 200));
});
