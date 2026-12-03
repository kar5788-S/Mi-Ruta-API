import mongoose from "mongoose";
import { opcionesEsquema } from "./opciones.js";

const unidadSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    placa: {
        type: String,
        required: [true, "La placa es obligatoria."],
        trim: true,
        uppercase: true,
        unique: true,
    },
    modelo: {
        type: String,
        required: [true, "El modelo es obligatorio."],
        trim: true,
    },
    capacidad: {
        type: Number,
        required: [true, "La capacidad es obligatoria."],
        min: [1, "La capacidad debe ser de al menos 1 pasajero."],
        validate: {
            validator: Number.isInteger,
            message: "La capacidad debe ser un número entero.",
        },
    },
    rutaId: {
        type: Number,
        required: [true, "La ruta asignada es obligatoria."],
        min: [1, "El ID de la ruta debe ser mayor a 0."],
    },
    activa: {
        type: Boolean,
        default: true,
    },
}, { ...opcionesEsquema, collection: "unidades" });

unidadSchema.virtual("ruta", {
    ref: "Ruta",
    localField: "rutaId",
    foreignField: "id",
    justOne: true,
});

const Unidad = mongoose.models.Unidad || mongoose.model("Unidad", unidadSchema);

export default Unidad;
