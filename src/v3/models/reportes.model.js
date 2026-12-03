import mongoose from "mongoose";
import { opcionesEsquema } from "./opciones.js";

export const TIPOS_REPORTE = ["Retraso", "Queja", "Incidente", "Sugerencia"];
export const ESTADOS_REPORTE = ["Pendiente", "Resuelto"];

const reporteSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    usuarioId: {
        type: Number,
        required: [true, "El usuario que reporta es obligatorio."],
        min: [1, "El ID del usuario debe ser mayor a 0."],
    },
    rutaId: {
        type: Number,
        required: [true, "La ruta del reporte es obligatoria."],
        min: [1, "El ID de la ruta debe ser mayor a 0."],
    },
    tipo: {
        type: String,
        required: [true, "El tipo de reporte es obligatorio."],
        enum: {
            values: TIPOS_REPORTE,
            message: `El tipo debe ser uno de estos valores: ${TIPOS_REPORTE.join(", ")}.`,
        },
    },
    descripcion: {
        type: String,
        required: [true, "La descripción es obligatoria."],
        trim: true,
        maxlength: [500, "La descripción no puede pasar de 500 caracteres."],
    },
    estado: {
        type: String,
        default: "Pendiente",
        enum: {
            values: ESTADOS_REPORTE,
            message: "El estado debe ser Pendiente o Resuelto.",
        },
    },
}, { ...opcionesEsquema, collection: "reportes" });

reporteSchema.virtual("ruta", {
    ref: "Ruta",
    localField: "rutaId",
    foreignField: "id",
    justOne: true,
});

reporteSchema.virtual("usuario", {
    ref: "Usuario",
    localField: "usuarioId",
    foreignField: "id",
    justOne: true,
});

const Reporte = mongoose.models.Reporte || mongoose.model("Reporte", reporteSchema);

export default Reporte;
