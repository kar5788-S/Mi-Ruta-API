import * as usuariosService from "../services/usuarios.services.js";
import { convertirId, leerBooleano, leerTexto } from "./helpers.js";

// GET /api/v3/usuarios
export async function listar(req, res, next) {
    try {
        const usuarios = await usuariosService.listarUsuarios({
            nombre: leerTexto(req.query.nombre),
            correo: leerTexto(req.query.correo),
            rol: leerTexto(req.query.rol),
            activo: leerBooleano(req.query.activo, "activo"),
        });
        return res.status(200).json({ total: usuarios.length, datos: usuarios });
    } catch (error) {
        return next(error);
    }
}

// GET /api/v3/usuarios/:id
export async function obtenerPorId(req, res, next) {
    try {
        const registro = await usuariosService.obtenerUsuarioPorId(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Usuario no encontrado." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// POST /api/v3/usuarios
export async function crear(req, res, next) {
    try {
        const registro = await usuariosService.crearUsuario(req.body ?? {});
        return res.status(201).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PUT o PATCH /api/v3/usuarios/:id
export async function actualizar(req, res, next) {
    try {
        const registro = await usuariosService.actualizarUsuario(convertirId(req.params.id), req.body ?? {});
        if (!registro) {
            return res.status(404).json({ mensaje: "Usuario no encontrado." });
        }
        return res.status(200).json(registro);
    } catch (error) {
        return next(error);
    }
}

// PATCH /api/v3/usuarios/:id/desactivar
export async function desactivar(req, res, next) {
    try {
        const registro = await usuariosService.desactivarUsuario(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Usuario no encontrado." });
        }
        return res.status(200).json({ mensaje: "Usuario desactivado correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}

// DELETE /api/v3/usuarios/:id
export async function eliminar(req, res, next) {
    try {
        const registro = await usuariosService.eliminarUsuario(convertirId(req.params.id));
        if (!registro) {
            return res.status(404).json({ mensaje: "Usuario no encontrado." });
        }
        return res.status(200).json({ mensaje: "Usuario eliminado correctamente.", datos: registro });
    } catch (error) {
        return next(error);
    }
}
