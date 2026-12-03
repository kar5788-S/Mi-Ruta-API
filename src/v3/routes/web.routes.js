import { Router } from "express";
import { mostrarInicio, mostrarPanel } from "../controllers/web/inicio.web.controller.js";
import * as rutas from "../controllers/web/rutas.web.controller.js";
import * as paradas from "../controllers/web/paradas.web.controller.js";
import * as unidades from "../controllers/web/unidades.web.controller.js";
import * as horarios from "../controllers/web/horarios.web.controller.js";
import * as usuarios from "../controllers/web/usuarios.web.controller.js";
import * as reportes from "../controllers/web/reportes.web.controller.js";

const router = Router();

router.get("/", mostrarInicio);
router.get("/panel", mostrarPanel);

// Rutas
router.get("/rutas", rutas.mostrarRutas);
router.get("/rutas/nuevo", rutas.mostrarNuevaRuta);
router.post("/rutas/nuevo", rutas.crearRutaWeb);
router.get("/rutas/:id", rutas.mostrarDetalleRuta);
router.get("/rutas/:id/editar", rutas.mostrarEditarRuta);
router.post("/rutas/:id/editar", rutas.actualizarRutaWeb);
router.post("/rutas/:id/desactivar", rutas.desactivarRutaWeb);
router.post("/rutas/:id/eliminar", rutas.eliminarRutaWeb);

// Paradas
router.get("/paradas", paradas.mostrarParadas);
router.get("/paradas/nuevo", paradas.mostrarNuevaParada);
router.post("/paradas/nuevo", paradas.crearParadaWeb);
router.get("/paradas/:id/editar", paradas.mostrarEditarParada);
router.post("/paradas/:id/editar", paradas.actualizarParadaWeb);
router.post("/paradas/:id/desactivar", paradas.desactivarParadaWeb);
router.post("/paradas/:id/eliminar", paradas.eliminarParadaWeb);

// Unidades
router.get("/unidades", unidades.mostrarUnidades);
router.get("/unidades/nuevo", unidades.mostrarNuevaUnidad);
router.post("/unidades/nuevo", unidades.crearUnidadWeb);
router.get("/unidades/:id/editar", unidades.mostrarEditarUnidad);
router.post("/unidades/:id/editar", unidades.actualizarUnidadWeb);
router.post("/unidades/:id/desactivar", unidades.desactivarUnidadWeb);
router.post("/unidades/:id/eliminar", unidades.eliminarUnidadWeb);

// Horarios
router.get("/horarios", horarios.mostrarHorarios);
router.get("/horarios/nuevo", horarios.mostrarNuevoHorario);
router.post("/horarios/nuevo", horarios.crearHorarioWeb);
router.get("/horarios/:id/editar", horarios.mostrarEditarHorario);
router.post("/horarios/:id/editar", horarios.actualizarHorarioWeb);
router.post("/horarios/:id/desactivar", horarios.desactivarHorarioWeb);
router.post("/horarios/:id/eliminar", horarios.eliminarHorarioWeb);

// Usuarios
router.get("/usuarios", usuarios.mostrarUsuarios);
router.get("/usuarios/nuevo", usuarios.mostrarNuevoUsuario);
router.post("/usuarios/nuevo", usuarios.crearUsuarioWeb);
router.get("/usuarios/:id/editar", usuarios.mostrarEditarUsuario);
router.post("/usuarios/:id/editar", usuarios.actualizarUsuarioWeb);
router.post("/usuarios/:id/desactivar", usuarios.desactivarUsuarioWeb);
router.post("/usuarios/:id/eliminar", usuarios.eliminarUsuarioWeb);

// Reportes
router.get("/reportes", reportes.mostrarReportes);
router.get("/reportes/nuevo", reportes.mostrarNuevoReporte);
router.post("/reportes/nuevo", reportes.crearReporteWeb);
router.get("/reportes/:id/editar", reportes.mostrarEditarReporte);
router.post("/reportes/:id/editar", reportes.actualizarReporteWeb);
router.post("/reportes/:id/resolver", reportes.resolverReporteWeb);
router.post("/reportes/:id/eliminar", reportes.eliminarReporteWeb);

export default router;
