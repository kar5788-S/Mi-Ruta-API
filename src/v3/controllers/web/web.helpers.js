// Funciones de apoyo para los controladores de la interfaz web (EJS).

// Convierte el :id de la URL; regresa null si no es válido
export function convertirIdWeb(valor) {
    const id = Number(valor);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// Filtro de estado de las tablas: "activos", "inactivos" o vacío (todos)
export function leerFiltroEstado(valor) {
    if (valor === "activos") {
        return true;
    }
    if (valor === "inactivos") {
        return false;
    }
    return undefined;
}

export function leerTexto(valor) {
    return typeof valor === "string" && valor.trim() ? valor.trim() : undefined;
}

export function leerEnteroOpcional(valor) {
    const numero = Number(valor);
    return valor !== undefined && valor !== "" && Number.isInteger(numero) && numero > 0 ? numero : undefined;
}

// Traduce los errores de Mongoose y de los servicios a un mensaje entendible para el usuario
export function mensajeDeError(error) {
    if (error.name === "ValidationError") {
        return Object.values(error.errors).map((detalle) =>
            detalle.name === "CastError"
                ? `El campo '${detalle.path}' tiene un valor inválido.`
                : detalle.message
        ).join(" ");
    }
    if (error.name === "CastError") {
        return `El campo '${error.path}' tiene un valor inválido.`;
    }
    if (error.code === 11000) {
        return "Ya existe un registro con esos datos.";
    }
    return error.message;
}

// Indica si el error es "esperado" (datos mal capturados) o un fallo del servidor
export function esErrorDeUsuario(error) {
    return Boolean(error.statusCode && error.statusCode < 500)
        || error.name === "ValidationError"
        || error.name === "CastError"
        || error.code === 11000;
}

// Arma la URL de redirección con el mensaje de éxito o de error
export function urlConAviso(ruta, { mensaje, error } = {}) {
    const parametros = new URLSearchParams();
    if (mensaje) {
        parametros.set("mensaje", mensaje);
    }
    if (error) {
        parametros.set("error", error);
    }
    const texto = parametros.toString();
    return texto ? `${ruta}?${texto}` : ruta;
}

// Mensajes de éxito que se muestran después de redirigir
export const AVISOS = {
    creado: "El registro se agregó correctamente.",
    actualizado: "Los cambios se guardaron correctamente.",
    eliminado: "El registro se eliminó correctamente.",
    desactivado: "El registro se desactivó correctamente.",
    resuelto: "El reporte se marcó como resuelto.",
};

export function avisosDesdeQuery(query = {}) {
    return {
        mensaje: AVISOS[query.mensaje] ?? "",
        error: typeof query.error === "string" ? query.error : "",
    };
}

// Página a la que se regresa después de una acción (solo se aceptan rutas internas)
export function rutaDeRegreso(valor, porDefecto) {
    return typeof valor === "string" && /^\/(?!\/)[\w\-/]*$/.test(valor) ? valor : porDefecto;
}
