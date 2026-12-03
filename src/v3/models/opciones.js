// Opciones que comparten todos los esquemas de Mongoose del proyecto.
// Se ocultan _id y la versión para que las respuestas JSON sean iguales a V1 y V2.
export const opcionesEsquema = {
    timestamps: true,
    versionKey: false,
    toJSON: {
        virtuals: true,
        transform(_documento, objeto) {
            delete objeto._id;
            return objeto;
        },
    },
    toObject: { virtuals: true },
    id: false,
};
