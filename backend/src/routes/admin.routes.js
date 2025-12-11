// src/routes/admin.routes.js
import { Router } from "express";
import { verifyAdmin } from "../middlewares/adminMiddleware.js";
import {
  getUsuarios,
  getUsuarioById,
  getEstadisticas,
  toggleUserStatus,
  deleteUsuario
} from "../controllers/admin.controller.js";

const router = Router();

// Todas las rutas requieren autenticación de admin
router.use(verifyAdmin);

// Obtener usuarios con filtros
router.get("/usuarios", getUsuarios);

// Obtener estadísticas
router.get("/usuarios/estadisticas", getEstadisticas);

// Obtener usuario específico
router.get("/usuarios/:id", getUsuarioById);

// Cambiar estado del usuario (suspender/activar)
router.put("/usuarios/:id/status", toggleUserStatus);

// Cambiar rol del usuario (promover a admin / revocar)
router.put("/usuarios/:id/role", async (req, res, next) => {
  // forward to controller - lazily import to avoid circular issues
  const { changeUserRole } = await import('../controllers/admin.controller.js');
  return changeUserRole(req, res, next);
});

// Soft delete - eliminar usuario
router.delete("/usuarios/:id", deleteUsuario);

export default router;
