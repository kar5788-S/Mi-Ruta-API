// Carga los datos de ejemplo de src/data/*.json en MongoDB usando los modelos de Mongoose.
// Uso: npm run seed   (borra lo que haya en las colecciones y vuelve a insertar los ejemplos)
import "dotenv/config";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import { connectDB, closeDB } from "../config/database.mongoose.js";
import Ruta from "../v3/models/rutas.model.js";
import Parada from "../v3/models/paradas.model.js";
import Unidad from "../v3/models/unidades.model.js";
import Horario from "../v3/models/horarios.model.js";
import Usuario from "../v3/models/usuarios.model.js";
import Reporte from "../v3/models/reportes.model.js";

// El orden importa: primero rutas y usuarios, porque los demás los referencian
const colecciones = [
    ["rutas", Ruta],
    ["usuarios", Usuario],
    ["paradas", Parada],
    ["unidades", Unidad],
    ["horarios", Horario],
    ["reportes", Reporte],
];

async function leerJson(nombre) {
    const archivo = new URL(`../data/${nombre}.json`, import.meta.url);
    return JSON.parse(await readFile(archivo, "utf8"));
}

try {
    await connectDB();
    console.log(`Conectado a la base de datos "${mongoose.connection.name}".`);
    for (const [nombre, Modelo] of colecciones) {
        const datos = await leerJson(nombre);
        await Modelo.deleteMany({});
        await Modelo.insertMany(datos);
        await Modelo.syncIndexes();
        console.log(`  ${nombre}: ${datos.length} registros cargados.`);
    }
    console.log("Datos de ejemplo cargados correctamente.");
} catch (error) {
    console.error("No se pudieron cargar los datos:", error.message);
    process.exitCode = 1;
} finally {
    await closeDB();
}
