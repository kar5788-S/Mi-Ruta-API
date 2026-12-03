import { readFile, writeFile } from "node:fs/promises";
import { resources, normalizeValue, createError } from "../../shared/resources.js";

function dataFile(resourceName) {
  return new URL(`../../data/${resourceName}.json`, import.meta.url);
}

async function read(resourceName) {
  return JSON.parse(await readFile(dataFile(resourceName), "utf8"));
}

async function write(resourceName, records) {
  await writeFile(dataFile(resourceName), JSON.stringify(records, null, 2), "utf8");
}

async function validateReferences(resourceName, data) {
  for (const [field, rules] of Object.entries(resources[resourceName].fields)) {
    if (!rules.ref || data[field] === undefined) continue;
    const referenced = await read(rules.ref);
    if (!referenced.some((record) => record.id === data[field])) {
      throw createError(`El registro indicado en '${field}' no existe.`, 404);
    }
  }
}

function matches(record, filters) {
  return Object.entries(filters).every(([field, value]) => {
    if (typeof value === "string") return normalizeValue(record[field]).includes(normalizeValue(value));
    return record[field] === value;
  });
}

function hasDuplicate(resourceName, records, data, ignoredId) {
  const current = ignoredId === undefined ? {} : records.find((record) => record.id === ignoredId);
  const candidate = { ...current, ...data };
  return (resources[resourceName].unique || []).some((fields) => {
    if (fields.some((field) => candidate[field] === undefined)) return false;
    return records.some((record) =>
      record.id !== ignoredId
      && fields.every((field) => normalizeValue(record[field]) === normalizeValue(candidate[field]))
    );
  });
}

function assertUnique(resourceName, records, data, ignoredId) {
  if (hasDuplicate(resourceName, records, data, ignoredId)) {
    throw createError(`Ya existe un registro de ${resources[resourceName].label.toLowerCase()} con esos datos.`, 409);
  }
}

export async function list(resourceName, filters = {}) {
  return (await read(resourceName)).filter((record) => matches(record, filters)).sort((a, b) => a.id - b.id);
}

export async function get(resourceName, id) {
  return (await read(resourceName)).find((record) => record.id === id) ?? null;
}

export async function create(resourceName, data) {
  const records = await read(resourceName);
  await validateReferences(resourceName, data);
  assertUnique(resourceName, records, data);
  const id = records.length ? Math.max(...records.map((record) => record.id)) + 1 : 1;
  const record = { id, ...data };
  records.push(record);
  await write(resourceName, records);
  return record;
}

export async function update(resourceName, id, changes) {
  const records = await read(resourceName);
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) return null;
  await validateReferences(resourceName, changes);
  assertUnique(resourceName, records, changes, id);
  records[index] = { ...records[index], ...changes };
  await write(resourceName, records);
  return records[index];
}

export async function deactivate(resourceName, id) {
  const flag = Object.hasOwn(resources[resourceName].fields, "activa") ? "activa" : "activo";
  return update(resourceName, id, { [flag]: false });
}

export async function remove(resourceName, id) {
  const records = await read(resourceName);
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) return null;
  const [record] = records.splice(index, 1);
  await write(resourceName, records);
  return record;
}
