import * as rutasService from "../services/rutas.services.js";
import { convertirId, leerBooleano, leerTexto } from "./helpers.js";

// GET /api/v3/rutas
export async function listar(req, res, next) {
    try {
        const rutas = await rutasService.listarRutas({
            nombre: leerTexto(req.query.nombre),
            activa: leerBooleano(req.query.activa, "activa"),
        });
        return res.status(200).json({ total: rutas.length, datos: rutas });
    } catch (error) {
        return next(error);
    }
}

// GET /api/v3/rutas/:id
export async function obtenerPorId(req, res, next) {
    try {
        const registro = await rutasService.obtenerRutaPorId(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Ruta no encontrada." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// POST /api/v3/rutas
export async function crear(req, res, next) {
    try {
        const registro = await rutasService.crearRuta(req.body ?? {});
        return res.status(201).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PUT o PATCH /api/v3/rutas/:id
export async function actualizar(req, res, next) {
    try {
        const registro = await rutasService.actualizarRuta(convertirId(req.params.id), req.body ?? {});
        if (!registro) {
            return res.status(404).json({ mensaje: "Ruta no encontrada." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PATCH /api/v3/rutas/:id/desactivar
export async function desactivar(req, res, next) {
    try {
        const registro = await rutasService.desactivarRuta(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Ruta no encontrada." });
        }
        return res.status(200).json({ mensaje: "Ruta desactivada correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}

// GET /api/v3/rutas/:id/detalle  (ruta con sus paradas, unidades, horarios y reportes)
export async function obtenerDetalle(req, res, next) {
    try {
        const detalle = await rutasService.obtenerDetalleRuta(convertirId(req.params.id));
        if (!detalle) {
            return res.status(404).json({ mensaje: "Ruta no encontrada." });
        }
        return res.status(200).json(detalle);
    } catch (error) {
        return next(error);
    }
}

// DELETE /api/v3/rutas/:id
export async function eliminar(req, res, next) {
    try {
        const registro = await rutasService.eliminarRuta(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Ruta no encontrada." });
        }
        return res.status(200).json({ mensaje: "Ruta eliminada correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}
