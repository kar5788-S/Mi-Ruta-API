import * as reportesService from "../../services/reportes.services.js";
import * as rutasService from "../../services/rutas.services.js";
import * as usuariosService from "../../services/usuarios.services.js";
import { TIPOS_REPORTE, ESTADOS_REPORTE } from "../../models/reportes.model.js";
import {
    avisosDesdeQuery,
    convertirIdWeb,
    esErrorDeUsuario,
    leerEnteroOpcional,
    leerTexto,
    mensajeDeError,
    rutaDeRegreso,
    urlConAviso,
} from "./web.helpers.js";

const BASE = "/reportes";

// Datos que necesita el formulario (listas para los <select>)
async function datosFormulario() {
    return {
        rutas: await rutasService.listarRutas(),
        usuarios: await usuariosService.listarUsuarios(),
        tipos: TIPOS_REPORTE,
        estados: ESTADOS_REPORTE,
    };
}

// Convierte el documento de Mongo a texto para rellenar el formulario de edición
function valoresFormulario(registro) {
    const valores = {};
    for (const campo of ["usuarioId", "rutaId", "tipo", "descripcion", "estado"]) {
        valores[campo] = registro[campo] === undefined || registro[campo] === null ? "" : String(registro[campo]);
    }
    return valores;
}

async function renderFormulario(res, opciones) {
    const { statusCode = 200, ...datosVista } = opciones;
    return res.status(statusCode).render("reportes/formulario", {
        error: "",
        ...(await datosFormulario()),
        ...datosVista,
    });
}

// GET /reportes
export async function mostrarReportes(req, res, next) {
    try {
        const reportes = await reportesService.listarReportes({
            rutaId: leerEnteroOpcional(req.query.rutaId),
            tipo: leerTexto(req.query.tipo),
            estado: leerTexto(req.query.estado),
        });
        return res.render("reportes/index", {
            titulo: "Reportes",
            paginaActiva: "reportes",
            reportes,
            filtros: req.query,
            ...(await datosFormulario()),
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}

// GET /reportes/nuevo
export async function mostrarNuevoReporte(req, res, next) {
    try {
        return await renderFormulario(res, {
            titulo: "Agregar reporte",
            paginaActiva: "reportes",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: { estado: "Pendiente", rutaId: req.query.rutaId ?? "" },
        });
    } catch (error) {
        return next(error);
    }
}

// POST /reportes/nuevo
export async function crearReporteWeb(req, res, next) {
    try {
        await reportesService.crearReporte(req.body);
        return res.redirect(urlConAviso(BASE, { mensaje: "creado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        // Se vuelve a mostrar el formulario con lo que el usuario escribió y el error
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Agregar reporte",
            paginaActiva: "reportes",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// GET /reportes/:id/editar
export async function mostrarEditarReporte(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await reportesService.obtenerReportePorId(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Reporte no encontrado." }));
        }
        return await renderFormulario(res, {
            titulo: "Editar reporte",
            paginaActiva: "reportes",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: valoresFormulario(registro),
        });
    } catch (error) {
        return next(error);
    }
}

// POST /reportes/:id/editar
export async function actualizarReporteWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await reportesService.actualizarReporte(id, req.body);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Reporte no encontrado." }));
        }
        return res.redirect(urlConAviso(BASE, { mensaje: "actualizado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Editar reporte",
            paginaActiva: "reportes",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// POST /reportes/:id/resolver
export async function resolverReporteWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await reportesService.resolverReporte(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Reporte no encontrado." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "resuelto" }));
    } catch (error) {
        return next(error);
    }
}

// POST /reportes/:id/eliminar
export async function eliminarReporteWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await reportesService.eliminarReporte(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Reporte no encontrado." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "eliminado" }));
    } catch (error) {
        if (esErrorDeUsuario(error)) {
            return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { error: mensajeDeError(error) }));
        }
        return next(error);
    }
}
