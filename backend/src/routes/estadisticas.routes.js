import { Router } from 'express';
import {
  getEstadisticasDashboard,
  getMetricasPrincipales,
  getReservasPorMes,
  getResenasRecientes,
  exportarReportePdf
} from '../controllers/estadisticas.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// GET /api/estadisticas/pdf - Exportar reporte en PDF
router.get('/pdf', exportarReportePdf);

// GET /api/estadisticas - Obtener todas las estadísticas del dashboard
router.get('/', getEstadisticasDashboard);

// GET /api/estadisticas/metricas - Solo métricas principales
router.get('/metricas', getMetricasPrincipales);

// GET /api/estadisticas/reservas-por-mes - Gráfico de reservas
router.get('/reservas-por-mes', getReservasPorMes);

// GET /api/estadisticas/resenas-recientes - Últimas reseñas
router.get('/resenas-recientes', getResenasRecientes);

export default router;