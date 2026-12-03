import * as usuariosService from "../../services/usuarios.services.js";
import { ROLES } from "../../models/usuarios.model.js";
import {
    avisosDesdeQuery,
    convertirIdWeb,
    esErrorDeUsuario,
    leerFiltroEstado,
    leerTexto,
    mensajeDeError,
    rutaDeRegreso,
    urlConAviso,
} from "./web.helpers.js";

const BASE = "/usuarios";

// Datos que necesita el formulario (listas para los <select>)
async function datosFormulario() {
    return {
        roles: ROLES,
    };
}

// Convierte el documento de Mongo a texto para rellenar el formulario de edición
function valoresFormulario(registro) {
    const valores = {};
    for (const campo of ["nombre", "correo", "rol", "activo"]) {
        valores[campo] = registro[campo] === undefined || registro[campo] === null ? "" : String(registro[campo]);
    }
    return valores;
}

async function renderFormulario(res, opciones) {
    const { statusCode = 200, ...datosVista } = opciones;
    return res.status(statusCode).render("usuarios/formulario", {
        error: "",
        ...(await datosFormulario()),
        ...datosVista,
    });
}

// GET /usuarios
export async function mostrarUsuarios(req, res, next) {
    try {
        const usuarios = await usuariosService.listarUsuarios({
            nombre: leerTexto(req.query.nombre),
            rol: leerTexto(req.query.rol),
            activo: leerFiltroEstado(req.query.estado),
        });
        return res.render("usuarios/index", {
            titulo: "Usuarios",
            paginaActiva: "usuarios",
            usuarios,
            filtros: req.query,
            ...(await datosFormulario()),
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}

// GET /usuarios/nuevo
export async function mostrarNuevoUsuario(req, res, next) {
    try {
        return await renderFormulario(res, {
            titulo: "Agregar usuario",
            paginaActiva: "usuarios",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: { activo: "true", rol: "usuario" },
        });
    } catch (error) {
        return next(error);
    }
}

// POST /usuarios/nuevo
export async function crearUsuarioWeb(req, res, next) {
    try {
        await usuariosService.crearUsuario(req.body);
        return res.redirect(urlConAviso(BASE, { mensaje: "creado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        // Se vuelve a mostrar el formulario con lo que el usuario escribió y el error
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Agregar usuario",
            paginaActiva: "usuarios",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// GET /usuarios/:id/editar
export async function mostrarEditarUsuario(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await usuariosService.obtenerUsuarioPorId(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Usuario no encontrado." }));
        }
        return await renderFormulario(res, {
            titulo: "Editar usuario",
            paginaActiva: "usuarios",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: valoresFormulario(registro),
        });
    } catch (error) {
        return next(error);
    }
}

// POST /usuarios/:id/editar
export async function actualizarUsuarioWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await usuariosService.actualizarUsuario(id, req.body);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Usuario no encontrado." }));
        }
        return res.redirect(urlConAviso(BASE, { mensaje: "actualizado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Editar usuario",
            paginaActiva: "usuarios",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// POST /usuarios/:id/desactivar
export async function desactivarUsuarioWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await usuariosService.desactivarUsuario(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Usuario no encontrado." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "desactivado" }));
    } catch (error) {
        return next(error);
    }
}

// POST /usuarios/:id/eliminar
export async function eliminarUsuarioWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await usuariosService.eliminarUsuario(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Usuario no encontrado." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "eliminado" }));
    } catch (error) {
        if (esErrorDeUsuario(error)) {
            return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { error: mensajeDeError(error) }));
        }
        return next(error);
    }
}
