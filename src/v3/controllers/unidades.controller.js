import * as unidadesService from "../services/unidades.services.js";
import { convertirId, leerBooleano, leerEntero, leerTexto } from "./helpers.js";

// GET /api/v3/unidades
export async function listar(req, res, next) {
    try {
        const unidades = await unidadesService.listarUnidades({
            placa: leerTexto(req.query.placa),
            rutaId: leerEntero(req.query.rutaId, "rutaId"),
            activa: leerBooleano(req.query.activa, "activa"),
        });
        return res.status(200).json({ total: unidades.length, datos: unidades });
    } catch (error) {
        return next(error);
    }
}

// GET /api/v3/unidades/:id
export async function obtenerPorId(req, res, next) {
    try {
        const registro = await unidadesService.obtenerUnidadPorId(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Unidad no encontrada." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// POST /api/v3/unidades
export async function crear(req, res, next) {
    try {
        const registro = await unidadesService.crearUnidad(req.body ?? {});
        return res.status(201).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PUT o PATCH /api/v3/unidades/:id
export async function actualizar(req, res, next) {
    try {
        const registro = await unidadesService.actualizarUnidad(convertirId(req.params.id), req.body ?? {});
        if (!registro) {
            return res.status(404).json({ mensaje: "Unidad no encontrada." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PATCH /api/v3/unidades/:id/desactivar
export async function desactivar(req, res, next) {
    try {
        const registro = await unidadesService.desactivarUnidad(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Unidad no encontrada." });
        }
        return res.status(200).json({ mensaje: "Unidad desactivada correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}

// DELETE /api/v3/unidades/:id
export async function eliminar(req, res, next) {
    try {
        const registro = await unidadesService.eliminarUnidad(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Unidad no encontrada." });
        }
        return res.status(200).json({ mensaje: "Unidad eliminada correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}
