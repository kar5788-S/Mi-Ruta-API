import mongoose from "mongoose";
import { opcionesEsquema } from "./opciones.js";

const rutaSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    nombre: {
        type: String,
        required: [true, "El nombre de la ruta es obligatorio."],
        trim: true,
    },
    origen: {
        type: String,
        required: [true, "El origen es obligatorio."],
        trim: true,
    },
    destino: {
        type: String,
        required: [true, "El destino es obligatorio."],
        trim: true,
    },
    tarifa: {
        type: Number,
        required: [true, "La tarifa es obligatoria."],
        min: [0, "La tarifa no puede ser negativa."],
    },
    activa: {
        type: Boolean,
        default: true,
    },
}, { ...opcionesEsquema, collection: "rutas" });

// El nombre de la ruta no se puede repetir (sin importar mayúsculas)
rutaSchema.index({ nombre: 1 }, { unique: true, collation: { locale: "es", strength: 2 } });

const Ruta = mongoose.models.Ruta || mongoose.model("Ruta", rutaSchema);

export default Ruta;
