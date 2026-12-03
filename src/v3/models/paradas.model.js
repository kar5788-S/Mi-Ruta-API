import mongoose from "mongoose";
import { opcionesEsquema } from "./opciones.js";

const paradaSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    nombre: {
        type: String,
        required: [true, "El nombre de la parada es obligatorio."],
        trim: true,
    },
    rutaId: {
        type: Number,
        required: [true, "La ruta de la parada es obligatoria."],
        min: [1, "El ID de la ruta debe ser mayor a 0."],
    },
    orden: {
        type: Number,
        required: [true, "El orden de la parada es obligatorio."],
        min: [1, "El orden debe ser mayor o igual a 1."],
        validate: {
            validator: Number.isInteger,
            message: "El orden debe ser un número entero.",
        },
    },
    activa: {
        type: Boolean,
        default: true,
    },
}, { ...opcionesEsquema, collection: "paradas" });

// Una ruta no puede tener dos paradas con el mismo orden
paradaSchema.index({ rutaId: 1, orden: 1 }, { unique: true });

// Relación virtual para traer los datos de la ruta con populate()
paradaSchema.virtual("ruta", {
    ref: "Ruta",
    localField: "rutaId",
    foreignField: "id",
    justOne: true,
});

const Parada = mongoose.models.Parada || mongoose.model("Parada", paradaSchema);

export default Parada;
