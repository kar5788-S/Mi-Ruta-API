import { Router } from "express";
import { resources } from "./resources.js";
import { createResourceController } from "./resource-controller.js";

export function createResourceRouter(version, resourceName) {
  const router = Router();
  const controller = createResourceController(version, resourceName);

  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", controller.create);
  router.put("/:id", controller.update);
  router.patch("/:id", controller.update);
  if (Object.hasOwn(resources[resourceName].fields, "activa") || Object.hasOwn(resources[resourceName].fields, "activo")) {
    router.patch("/:id/desactivar", controller.deactivate);
  }
  if (resourceName === "reportes") {
    router.patch("/:id/resolver", controller.resolve);
  }
  router.delete("/:id", controller.remove);
  return router;
}
