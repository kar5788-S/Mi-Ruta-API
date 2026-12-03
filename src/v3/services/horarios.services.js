import Horario from "../models/horarios.model.js";
import Ruta from "../models/rutas.model.js";
import {
    calcularSiguienteId,
    opcionesActualizar,
    tomarCampos,
    validarCambios,
    validarReferencia,
} from "./helpers.js";

const CAMPOS = ["rutaId", "horaSalida", "dia", "activa"];

export async function listarHorarios({ rutaId, dia, activa } = {}) {
    const filtro = {};
    if (rutaId !== undefined) {
        filtro.rutaId = rutaId;
    }
    if (typeof dia === "string" && dia.trim()) {
        filtro.dia = dia.trim();
    }
    if (typeof activa === "boolean") {
        filtro.activa = activa;
    }
    return Horario.find(filtro).sort({ rutaId: 1, horaSalida: 1 }).populate("ruta");
}

export async function obtenerHorarioPorId(id) {
    return Horario.findOne({ id }).populate("ruta");
}

export async function crearHorario(datos = {}) {
    const nuevoHorario = tomarCampos(datos, CAMPOS);
    await validarReferencia(Ruta, nuevoHorario.rutaId, "La ruta seleccionada no existe.");
    return Horario.create({ id: await calcularSiguienteId(Horario), ...nuevoHorario });
}

export async function actualizarHorario(id, datos = {}) {
    const cambios = tomarCampos(datos, CAMPOS);
    validarCambios(cambios);
    await validarReferencia(Ruta, cambios.rutaId, "La ruta seleccionada no existe.");
    return Horario.findOneAndUpdate({ id }, { $set: cambios }, opcionesActualizar).populate("ruta");
}

export async function desactivarHorario(id) {
    return Horario.findOneAndUpdate({ id }, { $set: { activa: false } }, opcionesActualizar);
}

export async function eliminarHorario(id) {
    return Horario.findOneAndDelete({ id });
}
