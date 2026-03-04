// src/routes/admin.routes.js
import { Router } from "express";
import { verifyAdmin } from "../middlewares/adminMiddleware.js";
import {
  // Funciones de usuarios
  getUsuarios,
  getUsuarioById,
  getEstadisticas,
  toggleUserStatus,
  deleteUsuario,
  changeUserRole,
  exportarUsuariosPdf,

  // 🆕 Funciones de salones
  getSalones,
  exportarSalonesPdf,
  toggleSalonStatus,
  deleteSalon,

  // 🆕 Funciones de solicitudes
  obtenerSolicitudes,
  obtenerEstadisticasSolicitudes,
  aprobarSalon,
  rechazarSalon,
  solicitarCambios,
  marcarEnRevision,
  obtenerHistorialSalon,

  // 🆕 Funciones de dashboard
  getDashboardStats,
  exportarDashboardPdf,
  getTendenciaReservas,
  getTopSalones
} from "../controllers/admin.controller.js";

const router = Router();

// Todas las rutas requieren autenticación de admin
router.use(verifyAdmin);

// ========================================
// RUTAS DE GESTIÓN DE USUARIOS
// ========================================
router.get("/usuarios", getUsuarios);
router.get("/usuarios/estadisticas", getEstadisticas);
router.get("/usuarios/exportar", exportarUsuariosPdf);
router.get("/usuarios/:id", getUsuarioById);
router.put("/usuarios/:id/status", toggleUserStatus);
router.put("/usuarios/:id/role", changeUserRole);
router.delete("/usuarios/:id", deleteUsuario);

// ========================================
// RUTAS DE GESTIÓN DE SALONES
// ========================================
router.get("/salones", getSalones);
router.get("/salones/exportar", exportarSalonesPdf);
router.put("/salones/:id/status", toggleSalonStatus);
router.delete("/salones/:id", deleteSalon);

// ========================================
// 🆕 RUTAS DE GESTIÓN DE SOLICITUDES
// ========================================
router.get('/solicitudes', obtenerSolicitudes);
router.get('/solicitudes/estadisticas', obtenerEstadisticasSolicitudes);
router.get('/solicitudes/:id/historial', obtenerHistorialSalon);
router.post('/solicitudes/:id/aprobar', aprobarSalon);
router.post('/solicitudes/:id/rechazar', rechazarSalon);
router.post('/solicitudes/:id/solicitar-cambios', solicitarCambios);
router.post('/solicitudes/:id/en-revision', marcarEnRevision);

// ========================================
// 🆕 RUTAS DE DASHBOARD
// ========================================
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/exportar', exportarDashboardPdf);
router.get('/dashboard/tendencia-reservas', getTendenciaReservas);
router.get('/dashboard/top-salones', getTopSalones);

export default router;
