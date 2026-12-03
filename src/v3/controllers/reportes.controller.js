import * as reportesService from "../services/reportes.services.js";
import { convertirId, leerEntero, leerTexto } from "./helpers.js";

// GET /api/v3/reportes
export async function listar(req, res, next) {
    try {
        const reportes = await reportesService.listarReportes({
            usuarioId: leerEntero(req.query.usuarioId, "usuarioId"),
            rutaId: leerEntero(req.query.rutaId, "rutaId"),
            tipo: leerTexto(req.query.tipo),
            estado: leerTexto(req.query.estado),
        });
        return res.status(200).json({ total: reportes.length, datos: reportes });
    } catch (error) {
        return next(error);
    }
}

// GET /api/v3/reportes/:id
export async function obtenerPorId(req, res, next) {
    try {
        const registro = await reportesService.obtenerReportePorId(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Reporte no encontrado." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// POST /api/v3/reportes
export async function crear(req, res, next) {
    try {
        const registro = await reportesService.crearReporte(req.body ?? {});
        return res.status(201).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PUT o PATCH /api/v3/reportes/:id
export async function actualizar(req, res, next) {
    try {
        const registro = await reportesService.actualizarReporte(convertirId(req.params.id), req.body ?? {});
        if (!registro) {
            return res.status(404).json({ mensaje: "Reporte no encontrado." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PATCH /api/v3/reportes/:id/resolver
export async function resolver(req, res, next) {
    try {
        const registro = await reportesService.resolverReporte(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Reporte no encontrado." });
        }
        return res.status(200).json({ mensaje: "Reporte marcado como resuelto.", datos: registro });
    } catch (error) {
        return next(error);
    }
}

// DELETE /api/v3/reportes/:id
export async function eliminar(req, res, next) {
    try {
        const registro = await reportesService.eliminarReporte(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Reporte no encontrado." });
        }
        return res.status(200).json({ mensaje: "Reporte eliminado correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}
