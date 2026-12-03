// Funciones de apoyo para los controladores de la API V3.

export function crearError(mensaje, statusCode = 400) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

// Convierte el :id de la URL en número entero positivo, o lanza un error 400
export function convertirId(valor) {
    const id = Number(valor);
    if (!Number.isInteger(id) || id < 1) {
        throw crearError("El ID debe ser un número entero positivo.", 400);
    }
    return id;
}

// Para filtros como ?activa=true o ?activo=false
export function leerBooleano(valor, nombre) {
    if (valor === undefined || valor === "") {
        return undefined;
    }
    if (valor !== "true" && valor !== "false") {
        throw crearError(`El parámetro '${nombre}' debe ser 'true' o 'false'.`, 400);
    }
    return valor === "true";
}

// Para filtros como ?rutaId=2
export function leerEntero(valor, nombre) {
    if (valor === undefined || valor === "") {
        return undefined;
    }
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero < 1) {
        throw crearError(`El parámetro '${nombre}' debe ser un número entero positivo.`, 400);
    }
    return numero;
}

export function leerTexto(valor) {
    return typeof valor === "string" && valor.trim() ? valor.trim() : undefined;
}
