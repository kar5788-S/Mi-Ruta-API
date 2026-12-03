import { validateData, parseFilters, createError, resources } from "./resources.js";
import * as jsonService from "../v1/services/resources.service.js";
import * as mongoService from "../v2/services/resources.service.js";
import * as mongooseService from "../v3/services/resources.service.js";

const services = { v1: jsonService, v2: mongoService, v3: mongooseService };

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function createResourceController(version, resourceName) {
  const service = services[version];
  const respond = (operation) => async (req, res, next) => {
    try {
      await operation(req, res);
    } catch (error) {
      if (error.statusCode) return res.status(error.statusCode).json({ mensaje: error.message });
      return next(error);
    }
  };
  const requireId = (req) => {
    const id = parseId(req.params.id);
    if (id === null) throw createError("El ID debe ser un entero positivo.", 400);
    return id;
  };

  return {
    list: respond(async (req, res) => {
      const { errors, filters } = parseFilters(resourceName, req.query);
      if (errors.length) return res.status(400).json({ mensaje: "Filtros inválidos.", errores: errors });
      const records = await service.list(resourceName, filters);
      return res.status(200).json({ total: records.length, datos: records });
    }),
    get: respond(async (req, res) => {
      const record = await service.get(resourceName, requireId(req));
      if (!record) return res.status(404).json({ mensaje: `${resources[resourceName].label} no encontrado.` });
      return res.status(200).json(record);
    }),
    create: respond(async (req, res) => {
      const { errors, data } = validateData(resourceName, req.body ?? {});
      if (errors.length) return res.status(400).json({ mensaje: "Datos inválidos.", errores: errors });
      const record = await service.create(resourceName, data);
      return res.status(201).json(record);
    }),
    update: respond(async (req, res) => {
      const { errors, data } = validateData(resourceName, req.body ?? {}, { partial: true });
      if (errors.length) return res.status(400).json({ mensaje: "Datos inválidos.", errores: errors });
      if (!Object.keys(data).length) throw createError("Debe proporcionar al menos un campo válido para actualizar.", 400);
      const record = await service.update(resourceName, requireId(req), data);
      if (!record) return res.status(404).json({ mensaje: `${resources[resourceName].label} no encontrado.` });
      return res.status(200).json(record);
    }),
    deactivate: respond(async (req, res) => {
      const record = await service.deactivate(resourceName, requireId(req));
      if (!record) return res.status(404).json({ mensaje: `${resources[resourceName].label} no encontrado.` });
      return res.status(200).json({ mensaje: `${resources[resourceName].label} desactivado correctamente.`, datos: record });
    }),
    resolve: respond(async (req, res) => {
      const record = await service.update(resourceName, requireId(req), { estado: "Resuelto" });
      if (!record) return res.status(404).json({ mensaje: "Reporte no encontrado." });
      return res.status(200).json({ mensaje: "Reporte resuelto correctamente.", datos: record });
    }),
    remove: respond(async (req, res) => {
      const record = await service.remove(resourceName, requireId(req));
      if (!record) return res.status(404).json({ mensaje: `${resources[resourceName].label} no encontrado.` });
      return res.status(200).json({ mensaje: `${resources[resourceName].label} eliminado correctamente.`, datos: record });
    }),
  };
}
