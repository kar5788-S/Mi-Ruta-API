import mongoose from "mongoose";
import { opcionesEsquema } from "./opciones.js";

export const ROLES = ["administrador", "chofer", "usuario"];

const usuarioSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    nombre: {
        type: String,
        required: [true, "El nombre del usuario es obligatorio."],
        trim: true,
    },
    correo: {
        type: String,
        required: [true, "El correo es obligatorio."],
        trim: true,
        lowercase: true,
        unique: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "El correo no tiene un formato válido."],
    },
    rol: {
        type: String,
        required: [true, "El rol es obligatorio."],
        enum: {
            values: ROLES,
            message: `El rol debe ser uno de estos valores: ${ROLES.join(", ")}.`,
        },
    },
    activo: {
        type: Boolean,
        default: true,
    },
}, { ...opcionesEsquema, collection: "usuarios" });

const Usuario = mongoose.models.Usuario || mongoose.model("Usuario", usuarioSchema);

export default Usuario;
