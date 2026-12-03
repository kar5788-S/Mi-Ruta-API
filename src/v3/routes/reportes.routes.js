import { Router } from "express";
import * as controller from "../controllers/reportes.controller.js";

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", controller.crear);
router.put("/:id", controller.actualizar);
router.patch("/:id", controller.actualizar);
router.patch("/:id/resolver", controller.resolver);
router.delete("/:id", controller.eliminar);

export default router;
