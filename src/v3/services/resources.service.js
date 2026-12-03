import { resourceModels } from "../models/resources.model.js";
import { resources, createError } from "../../shared/resources.js";

function model(resourceName) {
  return resourceModels[resourceName];
}

async function validateReferences(resourceName, data) {
  for (const [field, rules] of Object.entries(resources[resourceName].fields)) {
    if (!rules.ref || data[field] === undefined) continue;
    if (!await model(rules.ref).exists({ id: data[field] })) {
      throw createError(`El registro indicado en '${field}' no existe.`, 404);
    }
  }
}

function buildFilter(resourceName, filters) {
  const filter = {};
  for (const [field, value] of Object.entries(filters)) {
    filter[field] = typeof value === "string"
      ? new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
      : value;
  }
  return filter;
}

export async function list(resourceName, filters = {}) {
  return model(resourceName).find(buildFilter(resourceName, filters)).sort({ id: 1 });
}

export async function get(resourceName, id) {
  return model(resourceName).findOne({ id });
}

export async function create(resourceName, data) {
  await validateReferences(resourceName, data);
  const last = await model(resourceName).findOne().sort({ id: -1 }).select({ id: 1 }).lean();
  return model(resourceName).create({ id: last ? last.id + 1 : 1, ...data });
}

export async function update(resourceName, id, changes) {
  await validateReferences(resourceName, changes);
  return model(resourceName).findOneAndUpdate(
    { id },
    { $set: changes },
    { new: true, runValidators: true },
  );
}

export async function deactivate(resourceName, id) {
  const flag = Object.hasOwn(resources[resourceName].fields, "activa") ? "activa" : "activo";
  return update(resourceName, id, { [flag]: false });
}

export async function remove(resourceName, id) {
  return model(resourceName).findOneAndDelete({ id });
}
