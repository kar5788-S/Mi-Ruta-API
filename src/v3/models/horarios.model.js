import mongoose from "mongoose";
import { opcionesEsquema } from "./opciones.js";

export const DIAS = ["Lunes a Viernes", "Sábado", "Domingo", "Fines de semana", "Todos los días"];

const horarioSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    rutaId: {
        type: Number,
        required: [true, "La ruta del horario es obligatoria."],
        min: [1, "El ID de la ruta debe ser mayor a 0."],
    },
    horaSalida: {
        type: String,
        required: [true, "La hora de salida es obligatoria."],
        trim: true,
        // Formato de 24 horas, por ejemplo 06:30 o 18:45
        match: [/^([01]\d|2[0-3]):[0-5]\d$/, "La hora de salida debe tener el formato HH:MM (24 horas)."],
    },
    dia: {
        type: String,
        required: [true, "El día es obligatorio."],
        enum: {
            values: DIAS,
            message: `El día debe ser uno de estos valores: ${DIAS.join(", ")}.`,
        },
    },
    activa: {
        type: Boolean,
        default: true,
    },
}, { ...opcionesEsquema, collection: "horarios" });

horarioSchema.virtual("ruta", {
    ref: "Ruta",
    localField: "rutaId",
    foreignField: "id",
    justOne: true,
});

const Horario = mongoose.models.Horario || mongoose.model("Horario", horarioSchema);

export default Horario;
