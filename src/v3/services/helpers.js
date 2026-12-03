// Funciones de apoyo que usan todos los servicios de la versión 3 (Mongoose).

export function crearError(mensaje, statusCode = 400) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

// Evita que caracteres especiales rompan la expresión regular de búsqueda
export function regexSeguro(texto, exacto = false) {
    const escapado = texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(exacto ? `^${escapado}$` : escapado, "i");
}

// Los registros usan un id numérico (1, 2, 3...) igual que en V1 y V2
export async function calcularSiguienteId(Modelo) {
    const ultimo = await Modelo.findOne().sort({ id: -1 }).select({ id: 1 }).lean();
    return ultimo?.id ? ultimo.id + 1 : 1;
}

// Solo toma los campos permitidos y descarta los que vienen vacíos (undefined)
export function tomarCampos(datos = {}, campos = []) {
    const resultado = {};
    for (const campo of campos) {
        if (datos[campo] !== undefined) {
            resultado[campo] = typeof datos[campo] === "string" ? datos[campo].trim() : datos[campo];
        }
    }
    return resultado;
}

// Revisa que un id de otra colección exista (por ejemplo, que la ruta de una parada exista)
export async function validarReferencia(Modelo, id, mensaje) {
    // Si viene vacío no se revisa aquí: Mongoose avisa que el campo es obligatorio
    if (id === undefined || id === "" || id === null) {
        return;
    }
    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1 || !(await Modelo.exists({ id: numero }))) {
        throw crearError(mensaje, 400);
    }
}

export function validarCambios(cambios) {
    if (Object.keys(cambios).length === 0) {
        throw crearError("Debe proporcionar al menos un campo válido para actualizar.", 400);
    }
}

export const opcionesActualizar = { returnDocument: "after", runValidators: true };
