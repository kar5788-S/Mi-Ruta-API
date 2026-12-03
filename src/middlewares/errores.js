// Middlewares para manejar las rutas inexistentes y los errores de toda la aplicación.
// Si la petición es de la API se responde con JSON; si es de la interfaz web se muestra una página.

function esPeticionApi(req) {
    return req.originalUrl.startsWith("/api");
}

// Saca la lista de mensajes de un error de validación de Mongoose
function detallesDeValidacion(error) {
    return Object.values(error.errors).map((detalle) =>
        detalle.name === "CastError"
            ? `El campo '${detalle.path}' tiene un valor inválido.`
            : detalle.message
    );
}

function obtenerCodigo(error) {
    if (error.statusCode || error.status) {
        return error.statusCode || error.status;
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
        return 400;
    }
    if (error.code === 11000) {
        return 409;
    }
    return 500;
}

export function rutaNoEncontrada(req, res) {
    if (esPeticionApi(req)) {
        return res.status(404).json({ mensaje: `No existe la ruta ${req.method} ${req.originalUrl}.` });
    }
    return res.status(404).render("error", {
        titulo: "Página no encontrada",
        paginaActiva: "",
        codigo: 404,
        mensaje: "La página que buscas no existe o fue movida.",
    });
}

export function manejarErrores(error, req, res, _next) {
    const codigo = obtenerCodigo(error);
    if (codigo >= 500) {
        console.error(error);
    }

    let mensaje = error.message || "Error interno del servidor.";
    let errores;
    if (error.type === "entity.parse.failed") {
        mensaje = "El cuerpo de la petición no es un JSON válido.";
    } else if (error.name === "ValidationError") {
        mensaje = "Datos inválidos.";
        errores = detallesDeValidacion(error);
    } else if (error.name === "CastError") {
        mensaje = `El campo '${error.path}' tiene un valor inválido.`;
    } else if (error.code === 11000) {
        mensaje = "Ya existe un registro con un valor único duplicado.";
    } else if (codigo >= 500) {
        mensaje = "Ocurrió un error interno en el servidor.";
    }

    if (esPeticionApi(req)) {
        return res.status(codigo).json(errores ? { mensaje, errores } : { mensaje });
    }
    return res.status(codigo).render("error", {
        titulo: "Ocurrió un error",
        paginaActiva: "",
        codigo,
        mensaje: errores ? errores.join(" ") : mensaje,
    });
}
