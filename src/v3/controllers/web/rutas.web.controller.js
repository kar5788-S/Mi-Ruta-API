import * as rutasService from "../../services/rutas.services.js";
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

const BASE = "/rutas";

// Datos que necesita el formulario (listas para los <select>)
async function datosFormulario() {
    return {
    };
}

// Convierte el documento de Mongo a texto para rellenar el formulario de edición
function valoresFormulario(registro) {
    const valores = {};
    for (const campo of ["nombre", "origen", "destino", "tarifa", "activa"]) {
        valores[campo] = registro[campo] === undefined || registro[campo] === null ? "" : String(registro[campo]);
    }
    return valores;
}

async function renderFormulario(res, opciones) {
    const { statusCode = 200, ...datosVista } = opciones;
    return res.status(statusCode).render("rutas/formulario", {
        error: "",
        ...(await datosFormulario()),
        ...datosVista,
    });
}

// GET /rutas
export async function mostrarRutas(req, res, next) {
    try {
        const rutas = await rutasService.listarRutas({
            nombre: leerTexto(req.query.nombre),
            activa: leerFiltroEstado(req.query.estado),
        });
        return res.render("rutas/index", {
            titulo: "Rutas",
            paginaActiva: "rutas",
            rutas,
            filtros: req.query,
            ...(await datosFormulario()),
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}

// GET /rutas/nuevo
export async function mostrarNuevaRuta(req, res, next) {
    try {
        return await renderFormulario(res, {
            titulo: "Agregar ruta",
            paginaActiva: "rutas",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: { activa: "true" },
        });
    } catch (error) {
        return next(error);
    }
}

// POST /rutas/nuevo
export async function crearRutaWeb(req, res, next) {
    try {
        await rutasService.crearRuta(req.body);
        return res.redirect(urlConAviso(BASE, { mensaje: "creado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        // Se vuelve a mostrar el formulario con lo que el usuario escribió y el error
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Agregar ruta",
            paginaActiva: "rutas",
            modo: "nuevo",
            accion: `${BASE}/nuevo`,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// GET /rutas/:id/editar
export async function mostrarEditarRuta(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await rutasService.obtenerRutaPorId(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Ruta no encontrada." }));
        }
        return await renderFormulario(res, {
            titulo: "Editar ruta",
            paginaActiva: "rutas",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: valoresFormulario(registro),
        });
    } catch (error) {
        return next(error);
    }
}

// POST /rutas/:id/editar
export async function actualizarRutaWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await rutasService.actualizarRuta(id, req.body);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Ruta no encontrada." }));
        }
        return res.redirect(urlConAviso(BASE, { mensaje: "actualizado" }));
    } catch (error) {
        if (!esErrorDeUsuario(error)) {
            return next(error);
        }
        return renderFormulario(res, {
            statusCode: error.statusCode ?? 400,
            titulo: "Editar ruta",
            paginaActiva: "rutas",
            modo: "editar",
            accion: `${BASE}/${id}/editar`,
            edicionId: id,
            valores: req.body,
            error: mensajeDeError(error),
        }).catch(next);
    }
}

// POST /rutas/:id/desactivar
export async function desactivarRutaWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await rutasService.desactivarRuta(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Ruta no encontrada." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "desactivado" }));
    } catch (error) {
        return next(error);
    }
}

// POST /rutas/:id/eliminar
export async function eliminarRutaWeb(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const registro = await rutasService.eliminarRuta(id);
        if (!registro) {
            return res.redirect(urlConAviso(BASE, { error: "Ruta no encontrada." }));
        }
        return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { mensaje: "eliminado" }));
    } catch (error) {
        if (esErrorDeUsuario(error)) {
            return res.redirect(urlConAviso(rutaDeRegreso(req.body.volver, BASE), { error: mensajeDeError(error) }));
        }
        return next(error);
    }
}

// GET /rutas/:id  (detalle con paradas, unidades, horarios y reportes)
export async function mostrarDetalleRuta(req, res, next) {
    const id = convertirIdWeb(req.params.id);
    if (id === null) {
        return res.redirect(urlConAviso(BASE, { error: "El ID no es válido." }));
    }
    try {
        const detalle = await rutasService.obtenerDetalleRuta(id);
        if (!detalle) {
            return res.redirect(urlConAviso(BASE, { error: "Ruta no encontrada." }));
        }
        return res.render("rutas/detalle", {
            titulo: detalle.ruta.nombre,
            paginaActiva: "rutas",
            ...detalle,
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}
