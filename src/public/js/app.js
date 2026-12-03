const resourceInfo = [
  {
    id: "rutas",
    name: "Rutas",
    detail: "Trayectos y tarifas",
    icon: "↗",
    fields: [
      { name: "nombre", label: "Nombre", type: "text" },
      { name: "origen", label: "Origen", type: "text" },
      { name: "destino", label: "Destino", type: "text" },
      { name: "tarifa", label: "Tarifa", type: "number", min: 0, step: "0.01" },
      { name: "activa", label: "Activa", type: "checkbox" },
    ],
  },
  {
    id: "paradas",
    name: "Paradas",
    detail: "Puntos de ascenso",
    icon: "⌖",
    fields: [
      { name: "nombre", label: "Nombre", type: "text" },
      { name: "rutaId", label: "Ruta", type: "reference", resource: "rutas" },
      { name: "orden", label: "Orden", type: "number", min: 1, step: "1" },
      { name: "activa", label: "Activa", type: "checkbox" },
    ],
  },
  {
    id: "unidades",
    name: "Unidades",
    detail: "Vehículos activos",
    icon: "▰",
    fields: [
      { name: "placa", label: "Placa", type: "text" },
      { name: "modelo", label: "Modelo", type: "text" },
      { name: "capacidad", label: "Capacidad", type: "number", min: 1, step: "1" },
      { name: "rutaId", label: "Ruta", type: "reference", resource: "rutas" },
      { name: "activa", label: "Activa", type: "checkbox" },
    ],
  },
  {
    id: "horarios",
    name: "Horarios",
    detail: "Salidas por ruta",
    icon: "◷",
    fields: [
      { name: "rutaId", label: "Ruta", type: "reference", resource: "rutas" },
      { name: "horaSalida", label: "Hora de salida", type: "text" },
      { name: "dia", label: "Día", type: "text" },
      { name: "activa", label: "Activa", type: "checkbox" },
    ],
  },
  {
    id: "usuarios",
    name: "Usuarios",
    detail: "Acceso al sistema",
    icon: "◎",
    fields: [
      { name: "nombre", label: "Nombre", type: "text" },
      { name: "correo", label: "Correo", type: "email" },
      { name: "rol", label: "Rol", type: "text" },
      { name: "activo", label: "Activo", type: "checkbox" },
    ],
  },
  {
    id: "reportes",
    name: "Reportes",
    detail: "Avisos e incidencias",
    icon: "≋",
    fields: [
      { name: "usuarioId", label: "Usuario", type: "reference", resource: "usuarios" },
      { name: "rutaId", label: "Ruta", type: "reference", resource: "rutas" },
      { name: "tipo", label: "Tipo", type: "text" },
      { name: "descripcion", label: "Descripción", type: "textarea" },
      { name: "estado", label: "Estado", type: "select", options: ["Pendiente", "Resuelto"] },
    ],
  },
];

const columns = {
  rutas: ["id", "nombre", "origen", "destino", "tarifa", "activa"],
  paradas: ["id", "nombre", "rutaId", "orden", "activa"],
  unidades: ["id", "placa", "modelo", "capacidad", "rutaId", "activa"],
  horarios: ["id", "rutaId", "horaSalida", "dia", "activa"],
  usuarios: ["id", "nombre", "correo", "rol", "activo"],
  reportes: ["id", "usuarioId", "rutaId", "tipo", "descripcion", "estado"],
};

const resourcesElement = document.querySelector("#resources");
const versionElement = document.querySelector("#version");
const dialog = document.querySelector("#record-dialog");
const recordForm = document.querySelector("#record-form");
const createButton = document.querySelector("#create-record");
let selectedResource = null;
let editingRecord = null;

for (const resource of resourceInfo) {
  const button = document.createElement("button");
  button.className = "resource-card";
  button.type = "button";
  button.dataset.resource = resource.id;
  button.innerHTML = `<span class="resource-icon" aria-hidden="true">${resource.icon}</span><strong>${resource.name}</strong><small>${resource.detail}</small>`;
  button.addEventListener("click", () => loadResource(resource.id));
  resourcesElement.append(button);
}

function resourceUrl(resourceName) {
  return `/api/${versionElement.value}/${resourceName}`;
}

async function requestJSON(url, options) {
  const response = await fetch(url, options);
  const result = await response.json();
  if (!response.ok) {
    const details = Array.isArray(result.errores) ? ` ${result.errores.join(" ")}` : "";
    throw new Error(`${result.mensaje || "No fue posible completar la operación."}${details}`);
  }
  return result;
}

async function loadResource(resourceName) {
  selectedResource = resourceName;
  const resource = resourceInfo.find(({ id }) => id === resourceName);
  document.querySelectorAll(".resource-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.resource === resourceName);
  });
  document.querySelector("#resource-title").textContent = resource.name;
  document.querySelector("#resource-label").textContent = `${versionElement.value.toUpperCase()} · Consulta en vivo`;
  document.querySelector("#feedback").textContent = "";
  createButton.disabled = false;
  document.querySelector("#table-head").replaceChildren();
  document.querySelector("#table-body").innerHTML = '<tr><td class="empty-state">Cargando datos…</td></tr>';

  try {
    const result = await requestJSON(resourceUrl(resourceName));
    renderRecords(resourceName, result.datos);
  } catch (error) {
    document.querySelector("#record-count").textContent = "Sin conexión";
    document.querySelector("#table-body").innerHTML = '<tr><td class="empty-state">No se pudo cargar la información.</td></tr>';
    document.querySelector("#feedback").textContent = error.message;
  }
}

function renderRecords(resourceName, records) {
  const resource = resourceInfo.find(({ id }) => id === resourceName);
  const headers = columns[resourceName];
  const headRow = document.createElement("tr");
  for (const header of [...headers, "acciones"]) {
    const cell = document.createElement("th");
    cell.textContent = header;
    headRow.append(cell);
  }
  document.querySelector("#table-head").replaceChildren(headRow);
  document.querySelector("#record-count").textContent = `${records.length} ${records.length === 1 ? "registro" : "registros"}`;

  const body = document.querySelector("#table-body");
  body.replaceChildren();
  if (!records.length) {
    const row = body.insertRow();
    const cell = row.insertCell();
    cell.colSpan = headers.length + 1;
    cell.className = "empty-state";
    cell.textContent = "Todavía no hay datos para mostrar.";
    return;
  }

  for (const record of records) {
    const row = body.insertRow();
    for (const header of headers) {
      const cell = row.insertCell();
      const value = record[header];
      if (typeof value === "boolean") {
        const status = document.createElement("span");
        status.className = `status${value ? "" : " inactive"}`;
        status.textContent = value
          ? header === "activa" ? "Activa" : "Activo"
          : header === "activa" ? "Inactiva" : "Inactivo";
        cell.append(status);
      } else {
        cell.textContent = value ?? "—";
      }
    }

    const actions = row.insertCell();
    actions.className = "row-actions";
    actions.append(createActionButton("Editar", () => openRecordDialog(record)));
    if (resourceName === "reportes") {
      if (record.estado !== "Resuelto") {
        actions.append(createActionButton("Resolver", () => updateRecord(record.id, "resolver")));
      }
    } else if (resource.fields.some(({ name }) => name === "activa" || name === "activo")) {
      const isActive = record.activa ?? record.activo;
      if (isActive) {
        actions.append(createActionButton("Desactivar", () => updateRecord(record.id, "desactivar")));
      }
    }
    actions.append(createActionButton("Eliminar", () => deleteRecord(record)));
  }
}

function createActionButton(label, action) {
  const button = document.createElement("button");
  button.className = "text-button";
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

function appendFormField(container, field, value, isNew) {
  const wrapper = document.createElement("label");
  wrapper.className = `form-field${field.type === "checkbox" ? " checkbox-field" : ""}`;
  const label = document.createElement("span");
  label.textContent = field.label;
  wrapper.append(label);

  let input;
  if (field.type === "reference" || field.type === "select") {
    input = document.createElement("select");
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = `Selecciona ${field.label.toLocaleLowerCase("es-MX")}`;
    placeholder.disabled = true;
    placeholder.selected = value === undefined;
    input.append(placeholder);

    const options = field.type === "reference"
      ? field.records.map((record) => ({ value: record.id, label: field.resource === "usuarios" ? `${record.nombre} (${record.correo})` : record.nombre }))
      : field.options.map((option) => ({ value: option, label: option }));
    for (const option of options) {
      const element = document.createElement("option");
      element.value = String(option.value);
      element.textContent = option.label;
      input.append(element);
    }
    if (value !== undefined) input.value = String(value);
  } else if (field.type === "textarea") {
    input = document.createElement("textarea");
    input.rows = 3;
    input.value = value ?? "";
  } else if (field.type === "checkbox") {
    input = document.createElement("input");
    input.type = "checkbox";
    input.checked = value === undefined ? isNew : Boolean(value);
  } else {
    input = document.createElement("input");
    input.type = field.type;
    input.value = value ?? "";
    if (field.type === "number") {
      input.min = String(field.min);
      input.step = field.step;
    }
  }

  input.name = field.name;
  input.required = true;
  wrapper.append(input);
  container.append(wrapper);
}

async function openRecordDialog(record = null) {
  const resource = resourceInfo.find(({ id }) => id === selectedResource);
  editingRecord = record;
  document.querySelector("#dialog-title").textContent = record ? `Editar ${resource.name.toLowerCase()}` : `Agregar ${resource.name.toLowerCase()}`;
  document.querySelector("#dialog-resource").textContent = `${versionElement.value.toUpperCase()} · ${resource.name}`;
  document.querySelector("#form-feedback").textContent = "";
  document.querySelector("#save-record").disabled = false;
  const fieldsElement = document.querySelector("#form-fields");
  fieldsElement.replaceChildren();

  try {
    for (const field of resource.fields) {
      if (field.type === "reference") {
        const result = await requestJSON(resourceUrl(field.resource));
        field.records = result.datos;
      }
      appendFormField(fieldsElement, field, record?.[field.name], !record);
    }
    dialog.showModal();
  } catch (error) {
    document.querySelector("#feedback").textContent = error.message;
  }
}

async function updateRecord(id, action) {
  const path = action === "resolver" ? "resolver" : "desactivar";
  const resourceName = selectedResource;
  try {
    await requestJSON(`${resourceUrl(resourceName)}/${id}/${path}`, { method: "PATCH" });
    await loadResource(resourceName);
  } catch (error) {
    document.querySelector("#feedback").textContent = error.message;
  }
}

async function deleteRecord(record) {
  const resource = resourceInfo.find(({ id }) => id === selectedResource);
  if (!window.confirm(`¿Eliminar ${resource.name.toLowerCase()} #${record.id}? Esta acción no se puede deshacer.`)) return;
  try {
    await requestJSON(`${resourceUrl(selectedResource)}/${record.id}`, { method: "DELETE" });
    await loadResource(selectedResource);
  } catch (error) {
    document.querySelector("#feedback").textContent = error.message;
  }
}

createButton.addEventListener("click", () => openRecordDialog());
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => dialog.close());
versionElement.addEventListener("change", () => {
  if (selectedResource) loadResource(selectedResource);
});

recordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const resource = resourceInfo.find(({ id }) => id === selectedResource);
  const data = {};
  for (const field of resource.fields) {
    const input = recordForm.elements.namedItem(field.name);
    if (field.type === "checkbox") data[field.name] = input.checked;
    else if (field.type === "number") data[field.name] = Number(input.value);
    else if (field.type === "reference") data[field.name] = Number(input.value);
    else data[field.name] = input.value;
  }

  const saveButton = document.querySelector("#save-record");
  saveButton.disabled = true;
  document.querySelector("#form-feedback").textContent = "";
  try {
    const url = editingRecord
      ? `${resourceUrl(selectedResource)}/${editingRecord.id}`
      : resourceUrl(selectedResource);
    await requestJSON(url, {
      method: editingRecord ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    dialog.close();
    await loadResource(selectedResource);
  } catch (error) {
    document.querySelector("#form-feedback").textContent = error.message;
    saveButton.disabled = false;
  }
});
