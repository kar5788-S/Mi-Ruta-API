import test from "node:test";
import assert from "node:assert/strict";
import { validateData, parseFilters } from "../src/shared/resources.js";

test("valida los campos obligatorios y aplica defaults", () => {
  const { errors, data } = validateData("rutas", {
    nombre: "Ruta Centro",
    origen: "Terminal",
    destino: "Centro",
    tarifa: 10,
  });

  assert.deepEqual(errors, []);
  assert.equal(data.activa, true);
});

test("rechaza campos ajenos al recurso y valores con tipo incorrecto", () => {
  const { errors } = validateData("unidades", {
    placa: "ABC-123",
    modelo: "Van",
    capacidad: "15",
    rutaId: 1,
    admin: true,
  });

  assert.equal(errors.length, 2);
  assert.match(errors.join(" "), /capacidad/);
  assert.match(errors.join(" "), /admin/);
});

test("valida filtros tipados antes de consultar los datos", () => {
  const invalid = parseFilters("rutas", { activa: "si" });
  assert.equal(invalid.errors.length, 1);

  const valid = parseFilters("paradas", { rutaId: "2", nombre: "Centro" });
  assert.deepEqual(valid.errors, []);
  assert.deepEqual(valid.filters, { rutaId: 2, nombre: "Centro" });
});
