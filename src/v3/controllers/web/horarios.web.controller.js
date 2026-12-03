import * as horariosService from "../../services/horarios.services.js";
import * as rutasService from "../../services/rutas.services.js";
import { DIAS } from "../../models/horarios.model.js";
import {
    avisosDesdeQuery,
    convertirIdWeb,
    esErrorDeUsuario,
    leerFiltroEstado,
    leerEnteroOpcional,
    leerTexto,
    mensajeDeError,
    rutaDeRegreso,
    urlConAviso,
} from "./web.helpers.js";

const BASE = "/horarios";

// Datos que necesita el formulario (listas para los <select>)
async function datosFormulario() {
    return {
        rutas: await rutasService.listarRutas(),
        dias: DIAS,
    };
}

// Convierte el documento de Mongo a texto para rellenar el formulario de edición
function valoresFormulario(registro) {
    const valores = {};
    for (const campo of ["rutaId", "horaSalida", "dia", "activa"]) {
        valores[campo] = registro[campo] === undefined || registro[campo] === null ? "" : String(registro[campo]);
    }
    return valores;
}

async function renderFormulario(res, opciones) {
    const { statusCode = 200, ...datosVista } = opciones;
    return res.status(statusCode).render("horarios/formulario", {
        error: "",
        ...(await datosFormulario()),
        ...datosVista,
    });
}

// GET /horarios
export async function mostrarHorarios(req, res, next) {
    try {
        const horarios = await horariosService.listarHorarios({
            rutaId: leerEnteroOpcional(req.query.rutaId),
            dia: leerTexto(req.query.dia),
            activa: leerFiltroEstado(req.query.estado),
        });
        return res.render("horarios/index", {
            titulo: "Horarios",
            paginaActiva: "horarios",
            horarios,
            filtros: req.query,
            ...(await datosFormulario()),
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}

// GET /horarios/nuevo
export async function mostrarNuevoHorario(req, res, next) {
    try {
        return await renderFormulario(res, {
            titulo: "Agregar horario",
            paginaActiva: "horarios",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: { activa: "true", rutaId: req.query.rutaId ?? "" },
        });
    } catch (error) {
        return next(error);
    }
}

// POST /horarios/nuevo
export async function crearHorarioWeb(req, res, next) {
    try {
        await horariosService.crearHorario(req.body);
        return res.redirect(urlConAviso(BASE, { mensaje: "creado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        // Se vuelve a mostrar el formulario con lo que el usuario escribió y el error
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Agregar horario",
            paginaActiva: "horarios",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// GET /horarios/:id/editar
export async function mostrarEditarHorario(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await horariosService.obtenerHorarioPorId(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Horario no encontrado." }));
        }
        return await renderFormulario(res, {
            titulo: "Editar horario",
            paginaActiva: "horarios",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: valoresFormulario(registro),
        });
    } catch (error) {
        return next(error);
    }
}

// POST /horarios/:id/editar
export async function actualizarHorarioWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await horariosService.actualizarHorario(id, req.body);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Horario no encontrado." }));
        }
        return res.redirect(urlConAviso(BASE, { mensaje: "actualizado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Editar horario",
            paginaActiva: "horarios",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// POST /horarios/:id/desactivar
export async function desactivarHorarioWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await horariosService.desactivarHorario(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Horario no encontrado." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "desactivado" }));
    } catch (error) {
        return next(error);
    }
}

// POST /horarios/:id/eliminar
export async function eliminarHorarioWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await horariosService.eliminarHorario(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Horario no encontrado." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "eliminado" }));
    } catch (error) {
        if (esErrorDeUsuario(error)) {
            return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { error: mensajeDeError(error) }));
        }
        return next(error);
    }
}
