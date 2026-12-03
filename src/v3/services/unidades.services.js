import Unidad from "../models/unidades.model.js";
import Ruta from "../models/rutas.model.js";
import {
    calcularSiguienteId,
    crearError,
    opcionesActualizar,
    regexSeguro,
    tomarCampos,
    validarCambios,
    validarReferencia,
} from "./helpers.js";

const CAMPOS = ["placa", "modelo", "capacidad", "rutaId", "activa"];

async function validarPlacaUnica(placa, idIgnorado) {
    if (typeof placa !== "string" || !placa.trim()) {
        return;
    }
    const filtro = { placa: regexSeguro(placa.trim(), true) };
    if (idIgnorado) {
        filtro.id = { $ne: idIgnorado };
    }
    if (await Unidad.exists(filtro)) {
        throw crearError("Ya existe una unidad registrada con esa placa.", 409);
    }
}

export async function listarUnidades({ placa, rutaId, activa } = {}) {
    const filtro = {};
    if (typeof placa === "string" && placa.trim()) {
        filtro.placa = regexSeguro(placa.trim());
    }
    if (rutaId !== undefined) {
        filtro.rutaId = rutaId;
    }
    if (typeof activa === "boolean") {
        filtro.activa = activa;
    }
    return Unidad.find(filtro).sort({ id: 1 }).populate("ruta");
}

export async function obtenerUnidadPorId(id) {
    return Unidad.findOne({ id }).populate("ruta");
}

export async function crearUnidad(datos = {}) {
    const nuevaUnidad = tomarCampos(datos, CAMPOS);
    await validarReferencia(Ruta, nuevaUnidad.rutaId, "La ruta asignada no existe.");
    await validarPlacaUnica(nuevaUnidad.placa);
    return Unidad.create({ id: await calcularSiguienteId(Unidad), ...nuevaUnidad });
}

export async function actualizarUnidad(id, datos = {}) {
    const cambios = tomarCampos(datos, CAMPOS);
    validarCambios(cambios);
    await validarReferencia(Ruta, cambios.rutaId, "La ruta asignada no existe.");
    await validarPlacaUnica(cambios.placa, id);
    return Unidad.findOneAndUpdate({ id }, { $set: cambios }, opcionesActualizar).populate("ruta");
}

export async function desactivarUnidad(id) {
    return Unidad.findOneAndUpdate({ id }, { $set: { activa: false } }, opcionesActualizar);
}

export async function eliminarUnidad(id) {
    return Unidad.findOneAndDelete({ id });
}
