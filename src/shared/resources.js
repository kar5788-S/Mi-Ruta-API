export const resources = {
  rutas: {
    label: "Ruta",
    fields: {
      nombre: { type: "string", required: true },
      origen: { type: "string", required: true },
      destino: { type: "string", required: true },
      tarifa: { type: "number", required: true, min: 0 },
      activa: { type: "boolean", default: true },
    },
    filters: ["nombre", "activa"],
    unique: [["nombre"]],
  },
  paradas: {
    label: "Parada",
    fields: {
      nombre: { type: "string", required: true },
      rutaId: { type: "number", required: true, min: 1, integer: true, ref: "rutas" },
      orden: { type: "number", required: true, min: 1, integer: true },
      activa: { type: "boolean", default: true },
    },
    filters: ["nombre", "rutaId", "activa"],
    unique: [["rutaId", "orden"]],
  },
  unidades: {
    label: "Unidad",
    fields: {
      placa: { type: "string", required: true },
      modelo: { type: "string", required: true },
      capacidad: { type: "number", required: true, min: 1, integer: true },
      rutaId: { type: "number", required: true, min: 1, integer: true, ref: "rutas" },
      activa: { type: "boolean", default: true },
    },
    filters: ["placa", "rutaId", "activa"],
    unique: [["placa"]],
  },
  horarios: {
    label: "Horario",
    fields: {
      rutaId: { type: "number", required: true, min: 1, integer: true, ref: "rutas" },
      horaSalida: { type: "string", required: true },
      dia: { type: "string", required: true },
      activa: { type: "boolean", default: true },
    },
    filters: ["rutaId", "dia", "activa"],
  },
  usuarios: {
    label: "Usuario",
    fields: {
      nombre: { type: "string", required: true },
      correo: { type: "string", required: true },
      rol: { type: "string", required: true },
      activo: { type: "boolean", default: true },
    },
    filters: ["nombre", "correo", "rol", "activo"],
    unique: [["correo"]],
  },
  reportes: {
    label: "Reporte",
    fields: {
      usuarioId: { type: "number", required: true, min: 1, integer: true, ref: "usuarios" },
      rutaId: { type: "number", required: true, min: 1, integer: true, ref: "rutas" },
      tipo: { type: "string", required: true },
      descripcion: { type: "string", required: true },
      estado: { type: "string", required: true, default: "Pendiente", enum: ["Pendiente", "Resuelto"] },
    },
    filters: ["usuarioId", "rutaId", "tipo", "estado"],
  },
};

export const resourceNames = Object.keys(resources);

export function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function validateData(resourceName, body = {}, { partial = false } = {}) {
  const definition = resources[resourceName];
  const errors = [];
  const data = {};

  for (const key of Object.keys(body)) {
    if (!Object.hasOwn(definition.fields, key)) errors.push(`El campo '${key}' no está permitido.`);
  }

  for (const [field, rules] of Object.entries(definition.fields)) {
    const value = body[field];
    if (value === undefined) {
      if (!partial && rules.default !== undefined) data[field] = rules.default;
      else if (!partial && rules.required) errors.push(`${field} es obligatorio.`);
      continue;
    }

    if (rules.type === "string") {
      if (typeof value !== "string" || !value.trim()) {
        errors.push(`${field} debe ser un texto no vacío.`);
      } else if (rules.enum && !rules.enum.includes(value.trim())) {
        errors.push(`${field} debe ser uno de estos valores: ${rules.enum.join(", ")}.`);
      } else {
        data[field] = value.trim();
      }
    } else if (rules.type === "number") {
      if (typeof value !== "number" || !Number.isFinite(value) || value < rules.min || (rules.integer && !Number.isInteger(value))) {
        errors.push(`${field} debe ser ${rules.integer ? "un entero" : "un número"} mayor o igual a ${rules.min}.`);
      } else {
        data[field] = value;
      }
    } else if (rules.type === "boolean") {
      if (typeof value !== "boolean") errors.push(`${field} debe ser true o false.`);
      else data[field] = value;
    }
  }

  return { errors, data };
}

export function normalizeValue(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-MX")
    .trim();
}

export function parseFilters(resourceName, query) {
  const definition = resources[resourceName];
  const filters = {};
  const errors = [];

  for (const [key, rawValue] of Object.entries(query)) {
    if (!definition.filters.includes(key)) {
      errors.push(`El filtro '${key}' no está permitido.`);
      continue;
    }
    const field = definition.fields[key];
    if (field.type === "boolean") {
      if (rawValue !== "true" && rawValue !== "false") {
        errors.push(`El parámetro '${key}' debe ser 'true' o 'false'.`);
      } else {
        filters[key] = rawValue === "true";
      }
    } else if (field.type === "number") {
      const number = Number(rawValue);
      if (!Number.isInteger(number) || number < field.min) {
        errors.push(`${key} debe ser un entero positivo.`);
      } else {
        filters[key] = number;
      }
    } else if (typeof rawValue === "string" && rawValue.trim()) {
      filters[key] = rawValue.trim();
    }
  }

  return { errors, filters };
}
