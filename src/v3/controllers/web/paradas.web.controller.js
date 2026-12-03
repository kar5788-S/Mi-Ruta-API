import * as paradasService from "../../services/paradas.services.js";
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

const BASE = "/paradas";

// Datos que necesita el formulario (listas para los <select>)
async function datosFormulario() {
    return {
        rutas: await rutasService.listarRutas(),
    };
}

// Convierte el documento de Mongo a texto para rellenar el formulario de edición
function valoresFormulario(registro) {
    const valores = {};
    for (const campo of ["nombre", "rutaId", "orden", "activa"]) {
        valores[campo] = registro[campo] === undefined || registro[campo] === null ? "" : String(registro[campo]);
    }
    return valores;
}

async function renderFormulario(res, opciones) {
    const { statusCode = 200, ...datosVista } = opciones;
    return res.status(statusCode).render("paradas/formulario", {
        error: "",
        ...(await datosFormulario()),
        ...datosVista,
    });
}

// GET /paradas
export async function mostrarParadas(req, res, next) {
    try {
        const paradas = await paradasService.listarParadas({
            nombre: leerTexto(req.query.nombre),
            rutaId: leerEnteroOpcional(req.query.rutaId),
            activa: leerFiltroEstado(req.query.estado),
        });
        return res.render("paradas/index", {
            titulo: "Paradas",
            paginaActiva: "paradas",
            paradas,
            filtros: req.query,
            ...(await datosFormulario()),
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}

// GET /paradas/nuevo
export async function mostrarNuevaParada(req, res, next) {
    try {
        return await renderFormulario(res, {
            titulo: "Agregar parada",
            paginaActiva: "paradas",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: { activa: "true", rutaId: req.query.rutaId ?? "" },
        });
    } catch (error) {
        return next(error);
    }
}

// POST /paradas/nuevo
export async function crearParadaWeb(req, res, next) {
    try {
        await paradasService.crearParada(req.body);
        return res.redirect(urlConAviso(BASE, { mensaje: "creado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        // Se vuelve a mostrar el formulario con lo que el usuario escribió y el error
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Agregar parada",
            paginaActiva: "paradas",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// GET /paradas/:id/editar
export async function mostrarEditarParada(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await paradasService.obtenerParadaPorId(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Parada no encontrada." }));
        }
        return await renderFormulario(res, {
            titulo: "Editar parada",
            paginaActiva: "paradas",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: valoresFormulario(registro),
        });
    } catch (error) {
        return next(error);
    }
}

// POST /paradas/:id/editar
export async function actualizarParadaWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await paradasService.actualizarParada(id, req.body);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Parada no encontrada." }));
        }
        return res.redirect(urlConAviso(BASE, { mensaje: "actualizado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Editar parada",
            paginaActiva: "paradas",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// POST /paradas/:id/desactivar
export async function desactivarParadaWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await paradasService.desactivarParada(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Parada no encontrada." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "desactivado" }));
    } catch (error) {
        return next(error);
    }
}

// POST /paradas/:id/eliminar
export async function eliminarParadaWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await paradasService.eliminarParada(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Parada no encontrada." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "eliminado" }));
    } catch (error) {
        if (esErrorDeUsuario(error)) {
            return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { error: mensajeDeError(error) }));
        }
        return next(error);
    }
}
