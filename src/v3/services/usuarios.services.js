import Usuario from "../models/usuarios.model.js";
import Reporte from "../models/reportes.model.js";
import {
    calcularSiguienteId,
    crearError,
    opcionesActualizar,
    regexSeguro,
    tomarCampos,
    validarCambios,
} from "./helpers.js";

const CAMPOS = ["nombre", "correo", "rol", "activo"];

async function validarCorreoUnico(correo, idIgnorado) {
    if (typeof correo !== "string" || !correo.trim()) {
        return;
    }
    const filtro = { correo: regexSeguro(correo.trim(), true) };
    if (idIgnorado) {
        filtro.id = { $ne: idIgnorado };
    }
    if (await Usuario.exists(filtro)) {
        throw crearError("Ya existe un usuario registrado con ese correo.", 409);
    }
}

export async function listarUsuarios({ nombre, correo, rol, activo } = {}) {
    const filtro = {};
    if (typeof nombre === "string" && nombre.trim()) {
        filtro.nombre = regexSeguro(nombre.trim());
    }
    if (typeof correo === "string" && correo.trim()) {
        filtro.correo = regexSeguro(correo.trim());
    }
    if (typeof rol === "string" && rol.trim()) {
        filtro.rol = rol.trim();
    }
    if (typeof activo === "boolean") {
        filtro.activo = activo;
    }
    return Usuario.find(filtro).sort({ id: 1 });
}

export async function obtenerUsuarioPorId(id) {
    return Usuario.findOne({ id });
}

export async function crearUsuario(datos = {}) {
    const nuevoUsuario = tomarCampos(datos, CAMPOS);
    await validarCorreoUnico(nuevoUsuario.correo);
    return Usuario.create({ id: await calcularSiguienteId(Usuario), ...nuevoUsuario });
}

export async function actualizarUsuario(id, datos = {}) {
    const cambios = tomarCampos(datos, CAMPOS);
    validarCambios(cambios);
    await validarCorreoUnico(cambios.correo, id);
    return Usuario.findOneAndUpdate({ id }, { $set: cambios }, opcionesActualizar);
}

export async function desactivarUsuario(id) {
    return Usuario.findOneAndUpdate({ id }, { $set: { activo: false } }, opcionesActualizar);
}

export async function eliminarUsuario(id) {
    const reportes = await Reporte.countDocuments({ usuarioId: id });
    if (reportes > 0) {
        throw crearError(
            `No se puede eliminar el usuario porque tiene ${reportes} reporte(s) registrados. Puedes desactivarlo en su lugar.`,
            409
        );
    }
    return Usuario.findOneAndDelete({ id });
}
