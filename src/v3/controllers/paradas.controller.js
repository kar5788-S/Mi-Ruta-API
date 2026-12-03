import * as paradasService from "../services/paradas.services.js";
import { convertirId, leerBooleano, leerEntero, leerTexto } from "./helpers.js";

// GET /api/v3/paradas
export async function listar(req, res, next) {
    try {
        const paradas = await paradasService.listarParadas({
            nombre: leerTexto(req.query.nombre),
            rutaId: leerEntero(req.query.rutaId, "rutaId"),
            activa: leerBooleano(req.query.activa, "activa"),
        });
        return res.status(200).json({ total: paradas.length, datos: paradas });
    } catch (error) {
        return next(error);
    }
}

// GET /api/v3/paradas/:id
export async function obtenerPorId(req, res, next) {
    try {
        const registro = await paradasService.obtenerParadaPorId(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Parada no encontrada." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// POST /api/v3/paradas
export async function crear(req, res, next) {
    try {
        const registro = await paradasService.crearParada(req.body ?? {});
        return res.status(201).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PUT o PATCH /api/v3/paradas/:id
export async function actualizar(req, res, next) {
    try {
        const registro = await paradasService.actualizarParada(convertirId(req.params.id), req.body ?? {});
        if (!registro) {
            return res.status(404).json({ mensaje: "Parada no encontrada." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PATCH /api/v3/paradas/:id/desactivar
export async function desactivar(req, res, next) {
    try {
        const registro = await paradasService.desactivarParada(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Parada no encontrada." });
        }
        return res.status(200).json({ mensaje: "Parada desactivada correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}

// DELETE /api/v3/paradas/:id
export async function eliminar(req, res, next) {
    try {
        const registro = await paradasService.eliminarParada(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Parada no encontrada." });
        }
        return res.status(200).json({ mensaje: "Parada eliminada correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}
