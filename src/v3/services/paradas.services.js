import Parada from "../models/paradas.model.js";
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

const CAMPOS = ["nombre", "rutaId", "orden", "activa"];

async function validarOrdenUnico(rutaId, orden, idIgnorado) {
    if (rutaId === undefined || orden === undefined) {
        return;
    }
    const filtro = { rutaId: Number(rutaId), orden: Number(orden) };
    if (idIgnorado) {
        filtro.id = { $ne: idIgnorado };
    }
    if (await Parada.exists(filtro)) {
        throw crearError("Esa ruta ya tiene una parada con ese número de orden.", 409);
    }
}

export async function listarParadas({ nombre, rutaId, activa } = {}) {
    const filtro = {};
    if (typeof nombre === "string" && nombre.trim()) {
        filtro.nombre = regexSeguro(nombre.trim());
    }
    if (rutaId !== undefined) {
        filtro.rutaId = rutaId;
    }
    if (typeof activa === "boolean") {
        filtro.activa = activa;
    }
    return Parada.find(filtro).sort({ rutaId: 1, orden: 1 }).populate("ruta");
}

export async function obtenerParadaPorId(id) {
    return Parada.findOne({ id }).populate("ruta");
}

export async function crearParada(datos = {}) {
    const nuevaParada = tomarCampos(datos, CAMPOS);
    await validarReferencia(Ruta, nuevaParada.rutaId, "La ruta seleccionada no existe.");
    await validarOrdenUnico(nuevaParada.rutaId, nuevaParada.orden);
    return Parada.create({ id: await calcularSiguienteId(Parada), ...nuevaParada });
}

export async function actualizarParada(id, datos = {}) {
    const cambios = tomarCampos(datos, CAMPOS);
    validarCambios(cambios);
    const actual = await Parada.findOne({ id }).lean();
    if (!actual) {
        return null;
    }
    await validarReferencia(Ruta, cambios.rutaId, "La ruta seleccionada no existe.");
    await validarOrdenUnico(cambios.rutaId ?? actual.rutaId, cambios.orden ?? actual.orden, id);
    return Parada.findOneAndUpdate({ id }, { $set: cambios }, opcionesActualizar).populate("ruta");
}

export async function desactivarParada(id) {
    return Parada.findOneAndUpdate({ id }, { $set: { activa: false } }, opcionesActualizar);
}

export async function eliminarParada(id) {
    return Parada.findOneAndDelete({ id });
}
