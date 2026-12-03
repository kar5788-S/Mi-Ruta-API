import Reporte from "../models/reportes.model.js";
import Ruta from "../models/rutas.model.js";
import Usuario from "../models/usuarios.model.js";
import {
    calcularSiguienteId,
    opcionesActualizar,
    tomarCampos,
    validarCambios,
    validarReferencia,
} from "./helpers.js";

const CAMPOS = ["usuarioId", "rutaId", "tipo", "descripcion", "estado"];

export async function listarReportes({ usuarioId, rutaId, tipo, estado } = {}) {
    const filtro = {};
    if (usuarioId !== undefined) {
        filtro.usuarioId = usuarioId;
    }
    if (rutaId !== undefined) {
        filtro.rutaId = rutaId;
    }
    if (typeof tipo === "string" && tipo.trim()) {
        filtro.tipo = tipo.trim();
    }
    if (typeof estado === "string" && estado.trim()) {
        filtro.estado = estado.trim();
    }
    return Reporte.find(filtro).sort({ id: -1 }).populate("ruta").populate("usuario");
}

export async function obtenerReportePorId(id) {
    return Reporte.findOne({ id }).populate("ruta").populate("usuario");
}

export async function crearReporte(datos = {}) {
    const nuevoReporte = tomarCampos(datos, CAMPOS);
    await validarReferencia(Usuario, nuevoReporte.usuarioId, "El usuario seleccionado no existe.");
    await validarReferencia(Ruta, nuevoReporte.rutaId, "La ruta seleccionada no existe.");
    return Reporte.create({ id: await calcularSiguienteId(Reporte), ...nuevoReporte });
}

export async function actualizarReporte(id, datos = {}) {
    const cambios = tomarCampos(datos, CAMPOS);
    validarCambios(cambios);
    await validarReferencia(Usuario, cambios.usuarioId, "El usuario seleccionado no existe.");
    await validarReferencia(Ruta, cambios.rutaId, "La ruta seleccionada no existe.");
    return Reporte.findOneAndUpdate({ id }, { $set: cambios }, opcionesActualizar)
        .populate("ruta")
        .populate("usuario");
}

export async function resolverReporte(id) {
    return Reporte.findOneAndUpdate({ id }, { $set: { estado: "Resuelto" } }, opcionesActualizar);
}

export async function eliminarReporte(id) {
    return Reporte.findOneAndDelete({ id });
}
