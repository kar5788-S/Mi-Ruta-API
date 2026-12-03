import Ruta from "../models/rutas.model.js";
import Parada from "../models/paradas.model.js";
import Unidad from "../models/unidades.model.js";
import Horario from "../models/horarios.model.js";
import Reporte from "../models/reportes.model.js";
import {
    calcularSiguienteId,
    crearError,
    opcionesActualizar,
    regexSeguro,
    tomarCampos,
    validarCambios,
} from "./helpers.js";

const CAMPOS = ["nombre", "origen", "destino", "tarifa", "activa"];

async function validarNombreUnico(nombre, idIgnorado) {
    if (typeof nombre !== "string" || !nombre.trim()) {
        return;
    }
    const filtro = { nombre: regexSeguro(nombre.trim(), true) };
    if (idIgnorado) {
        filtro.id = { $ne: idIgnorado };
    }
    if (await Ruta.exists(filtro)) {
        throw crearError("Ya existe una ruta con ese nombre.", 409);
    }
}

export async function listarRutas({ nombre, activa } = {}) {
    const filtro = {};
    if (typeof nombre === "string" && nombre.trim()) {
        filtro.nombre = regexSeguro(nombre.trim());
    }
    if (typeof activa === "boolean") {
        filtro.activa = activa;
    }
    return Ruta.find(filtro).sort({ id: 1 });
}

export async function obtenerRutaPorId(id) {
    return Ruta.findOne({ id });
}

// Devuelve la ruta junto con todo lo que tiene relacionado
export async function obtenerDetalleRuta(id) {
    const ruta = await Ruta.findOne({ id });
    if (!ruta) {
        return null;
    }
    const [paradas, unidades, horarios, reportes] = await Promise.all([
        Parada.find({ rutaId: id }).sort({ orden: 1 }),
        Unidad.find({ rutaId: id }).sort({ id: 1 }),
        Horario.find({ rutaId: id }).sort({ horaSalida: 1 }),
        Reporte.find({ rutaId: id }).sort({ id: -1 }).populate("usuario"),
    ]);
    return { ruta, paradas, unidades, horarios, reportes };
}

export async function crearRuta(datos = {}) {
    const nuevaRuta = tomarCampos(datos, CAMPOS);
    await validarNombreUnico(nuevaRuta.nombre);
    return Ruta.create({ id: await calcularSiguienteId(Ruta), ...nuevaRuta });
}

export async function actualizarRuta(id, datos = {}) {
    const cambios = tomarCampos(datos, CAMPOS);
    validarCambios(cambios);
    await validarNombreUnico(cambios.nombre, id);
    return Ruta.findOneAndUpdate({ id }, { $set: cambios }, opcionesActualizar);
}

export async function desactivarRuta(id) {
    return Ruta.findOneAndUpdate({ id }, { $set: { activa: false } }, opcionesActualizar);
}

export async function eliminarRuta(id) {
    // No se borra una ruta que todavía tiene información ligada,
    // para no dejar paradas, unidades u horarios "huérfanos"
    const [paradas, unidades, horarios, reportes] = await Promise.all([
        Parada.countDocuments({ rutaId: id }),
        Unidad.countDocuments({ rutaId: id }),
        Horario.countDocuments({ rutaId: id }),
        Reporte.countDocuments({ rutaId: id }),
    ]);
    if (paradas + unidades + horarios + reportes > 0) {
        throw crearError(
            `No se puede eliminar la ruta porque tiene ${paradas} parada(s), ${unidades} unidad(es), ${horarios} horario(s) y ${reportes} reporte(s) asociados. Puedes desactivarla en su lugar.`,
            409
        );
    }
    return Ruta.findOneAndDelete({ id });
}
