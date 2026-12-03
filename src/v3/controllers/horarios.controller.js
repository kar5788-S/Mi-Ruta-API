import * as horariosService from "../services/horarios.services.js";
import { convertirId, leerBooleano, leerEntero, leerTexto } from "./helpers.js";

// GET /api/v3/horarios
export async function listar(req, res, next) {
    try {
        const horarios = await horariosService.listarHorarios({
            rutaId: leerEntero(req.query.rutaId, "rutaId"),
            dia: leerTexto(req.query.dia),
            activa: leerBooleano(req.query.activa, "activa"),
        });
        return res.status(200).json({ total: horarios.length, datos: horarios });
    } catch (error) {
        return next(error);
    }
}

// GET /api/v3/horarios/:id
export async function obtenerPorId(req, res, next) {
    try {
        const registro = await horariosService.obtenerHorarioPorId(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Horario no encontrado." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// POST /api/v3/horarios
export async function crear(req, res, next) {
    try {
        const registro = await horariosService.crearHorario(req.body ?? {});
        return res.status(201).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PUT o PATCH /api/v3/horarios/:id
export async function actualizar(req, res, next) {
    try {
        const registro = await horariosService.actualizarHorario(convertirId(req.params.id), req.body ?? {});
        if (!registro) {
            return res.status(404).json({ mensaje: "Horario no encontrado." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PATCH /api/v3/horarios/:id/desactivar
export async function desactivar(req, res, next) {
    try {
        const registro = await horariosService.desactivarHorario(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Horario no encontrado." });
        }
        return res.status(200).json({ mensaje: "Horario desactivado correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}

// DELETE /api/v3/horarios/:id
export async function eliminar(req, res, next) {
    try {
        const registro = await horariosService.eliminarHorario(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Horario no encontrado." });
        }
        return res.status(200).json({ mensaje: "Horario eliminado correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}
