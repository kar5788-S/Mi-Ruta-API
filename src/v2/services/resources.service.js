import { getDB } from "../../config/database.js";
import { resources, createError } from "../../shared/resources.js";

function collection(resourceName) {
  return getDB().collection(resourceName);
}

async function validateReferences(resourceName, data) {
  for (const [field, rules] of Object.entries(resources[resourceName].fields)) {
    if (!rules.ref || data[field] === undefined) continue;
    if (!await collection(rules.ref).findOne({ id: data[field] }, { projection: { _id: 1 } })) {
      throw createError(`El registro indicado en '${field}' no existe.`, 404);
    }
  }
}

async function assertUnique(resourceName, data, ignoredId) {
  for (const fields of resources[resourceName].unique || []) {
    const filter = {};
    for (const field of fields) {
      const value = data[field];
      if (value === undefined) continue;
      filter[field] = typeof value === "string"
        ? new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
        : value;
    }
    if (Object.keys(filter).length === fields.length) {
      if (ignoredId !== undefined) filter.id = { $ne: ignoredId };
      if (await collection(resourceName).findOne(filter, { projection: { _id: 1 } })) {
        throw createError(`Ya existe un registro de ${resources[resourceName].label.toLowerCase()} con esos datos.`, 409);
      }
    }
  }
}

function buildFilter(resourceName, filters) {
  const mongoFilter = {};
  for (const [field, value] of Object.entries(filters)) {
    mongoFilter[field] = typeof value === "string"
      ? { $regex: value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" }
      : value;
  }
  return mongoFilter;
}

export async function list(resourceName, filters = {}) {
  return collection(resourceName)
    .find(buildFilter(resourceName, filters), { projection: { _id: 0 } })
    .sort({ id: 1 })
    .toArray();
}

export async function get(resourceName, id) {
  return collection(resourceName).findOne({ id }, { projection: { _id: 0 } });
}

export async function create(resourceName, data) {
  await validateReferences(resourceName, data);
  await assertUnique(resourceName, data);
  const last = await collection(resourceName).findOne({}, { sort: { id: -1 }, projection: { id: 1 } });
  const record = { id: last ? last.id + 1 : 1, ...data };
  await collection(resourceName).insertOne(record);
  return record;
}

export async function update(resourceName, id, changes) {
  const current = await get(resourceName, id);
  if (!current) return null;
  await validateReferences(resourceName, changes);
  await assertUnique(resourceName, { ...current, ...changes }, id);
  await collection(resourceName).updateOne({ id }, { $set: changes });
  return get(resourceName, id);
}

export async function deactivate(resourceName, id) {
  const flag = Object.hasOwn(resources[resourceName].fields, "activa") ? "activa" : "activo";
  return update(resourceName, id, { [flag]: false });
}

export async function remove(resourceName, id) {
  const record = await get(resourceName, id);
  if (!record) return null;
  await collection(resourceName).deleteOne({ id });
  return record;
}
