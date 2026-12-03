import * as unidadesService from "../../services/unidades.services.js";
import * as rutasService from "../../services/rutas.services.js";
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

const BASE = "/unidades";

// Datos que necesita el formulario (listas para los <select>)
async function datosFormulario() {
    return {
        rutas: await rutasService.listarRutas(),
    };
}

// Convierte el documento de Mongo a texto para rellenar el formulario de edición
function valoresFormulario(registro) {
    const valores = {};
    for (const campo of ["placa", "modelo", "capacidad", "rutaId", "activa"]) {
        valores[campo] = registro[campo] === undefined || registro[campo] === null ? "" : String(registro[campo]);
    }
    return valores;
}

async function renderFormulario(res, opciones) {
    const { statusCode = 200, ...datosVista } = opciones;
    return res.status(statusCode).render("unidades/formulario", {
        error: "",
        ...(await datosFormulario()),
        ...datosVista,
    });
}

// GET /unidades
export async function mostrarUnidades(req, res, next) {
    try {
        const unidades = await unidadesService.listarUnidades({
            placa: leerTexto(req.query.placa),
            rutaId: leerEnteroOpcional(req.query.rutaId),
            activa: leerFiltroEstado(req.query.estado),
        });
        return res.render("unidades/index", {
            titulo: "Unidades",
            paginaActiva: "unidades",
            unidades,
            filtros: req.query,
            ...(await datosFormulario()),
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}

// GET /unidades/nuevo
export async function mostrarNuevaUnidad(req, res, next) {
    try {
        return await renderFormulario(res, {
            titulo: "Agregar unidad",
            paginaActiva: "unidades",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: { activa: "true", rutaId: req.query.rutaId ?? "" },
        });
    } catch (error) {
        return next(error);
    }
}

// POST /unidades/nuevo
export async function crearUnidadWeb(req, res, next) {
    try {
        await unidadesService.crearUnidad(req.body);
        return res.redirect(urlConAviso(BASE, { mensaje: "creado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        // Se vuelve a mostrar el formulario con lo que el usuario escribió y el error
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Agregar unidad",
            paginaActiva: "unidades",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// GET /unidades/:id/editar
export async function mostrarEditarUnidad(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await unidadesService.obtenerUnidadPorId(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Unidad no encontrada." }));
        }
        return await renderFormulario(res, {
            titulo: "Editar unidad",
            paginaActiva: "unidades",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: valoresFormulario(registro),
        });
    } catch (error) {
        return next(error);
    }
}

// POST /unidades/:id/editar
export async function actualizarUnidadWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await unidadesService.actualizarUnidad(id, req.body);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Unidad no encontrada." }));
        }
        return res.redirect(urlConAviso(BASE, { mensaje: "actualizado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Editar unidad",
            paginaActiva: "unidades",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// POST /unidades/:id/desactivar
export async function desactivarUnidadWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await unidadesService.desactivarUnidad(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Unidad no encontrada." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "desactivado" }));
    } catch (error) {
        return next(error);
    }
}

// POST /unidades/:id/eliminar
export async function eliminarUnidadWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await unidadesService.eliminarUnidad(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Unidad no encontrada." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "eliminado" }));
    } catch (error) {
        if (esErrorDeUsuario(error)) {
            return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { error: mensajeDeError(error) }));
        }
        return next(error);
    }
}
