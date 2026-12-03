import * as rutasService from "../../services/rutas.services.js";
import * as paradasService from "../../services/paradas.services.js";
import * as unidadesService from "../../services/unidades.services.js";
import * as horariosService from "../../services/horarios.services.js";
import * as usuariosService from "../../services/usuarios.services.js";
import * as reportesService from "../../services/reportes.services.js";
import { avisosDesdeQuery } from "./web.helpers.js";

// GET /  (página de inicio para el pasajero: rutas activas y sus horarios)
export async function mostrarInicio(req, res, next) {
    try {
        const [rutas, horarios] = await Promise.all([
            rutasService.listarRutas({ activa: true }),
            horariosService.listarHorarios({ activa: true }),
        ]);
        return res.render("inicio", {
            titulo: "Inicio",
            paginaActiva: "inicio",
            rutas,
            horarios,
        });
    } catch (error) {
        return next(error);
    }
}

// GET /panel  (resumen para el administrador)
export async function mostrarPanel(req, res, next) {
    try {
        const [rutas, paradas, unidades, horarios, usuarios, reportes] = await Promise.all([
            rutasService.listarRutas(),
            paradasService.listarParadas(),
            unidadesService.listarUnidades(),
            horariosService.listarHorarios(),
            usuariosService.listarUsuarios(),
            reportesService.listarReportes(),
        ]);
        const pendientes = reportes.filter((reporte) => reporte.estado === "Pendiente");
        return res.render("panel", {
            titulo: "Panel de administración",
            paginaActiva: "panel",
            totales: {
                rutas: rutas.length,
                paradas: paradas.length,
                unidades: unidades.length,
                horarios: horarios.length,
                usuarios: usuarios.length,
                reportes: reportes.length,
            },
            rutasActivas: rutas.filter((ruta) => ruta.activa).length,
            unidadesActivas: unidades.filter((unidad) => unidad.activa).length,
            capacidadTotal: unidades
                .filter((unidad) => unidad.activa)
                .reduce((suma, unidad) => suma + unidad.capacidad, 0),
            pendientes: pendientes.slice(0, 5),
            totalPendientes: pendientes.length,
            ...avisosDesdeQuery(req.query),
        });
    } catch (error) {
        return next(error);
    }
}
