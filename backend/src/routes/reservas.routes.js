import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import {
  createReserva,
  getReservasCliente,
  getDisponibilidadSalon,
  getFechasOcupadas,
  getReservasByPropietario,
  getReservaById,
  updateEstadoReserva,
  getEstadisticasReservas,
  getReservasProximas,
  verificarDisponibilidad,
  getReservasSalonMes,
  descargarComprobantePDF,
  reenviarComprobante,
  createReservaManual // 🆕 Nueva función
} from '../controllers/reservas.controller.js';

const router = Router();

// ===== RUTAS PÚBLICAS =====
router.get('/salon/:salonId/disponibilidad/:fecha', getDisponibilidadSalon);
router.get('/salon/:salonId/fechas-ocupadas', getFechasOcupadas);

// ===== RUTAS PROTEGIDAS (CLIENTES) =====
router.post('/', verifyToken, createReserva);
router.get('/mis-reservas', verifyToken, getReservasCliente);

// RUTAS PARA COMPROBANTES (tanto cliente como propietario pueden descargar)
router.get('/:id/comprobante/descargar', verifyToken, descargarComprobantePDF);
router.post('/:id/comprobante/reenviar', verifyToken, reenviarComprobante);

// ===== RUTAS PROTEGIDAS (PROPIETARIOS) =====
router.get('/propietario/reservas', verifyToken, getReservasByPropietario);
router.get('/propietario/reservas/:id', verifyToken, getReservaById);
router.patch('/propietario/reservas/:id/estado', verifyToken, updateEstadoReserva);
router.get('/propietario/estadisticas', verifyToken, getEstadisticasReservas);
router.get('/propietario/reservas-proximas', verifyToken, getReservasProximas);
router.get('/propietario/verificar-disponibilidad', verifyToken, verificarDisponibilidad);
router.get('/propietario/salon/:salonId/reservas/:año/:mes', verifyToken, getReservasSalonMes);

// 🆕 Nueva ruta para crear reservas manuales (solo propietarios)
router.post('/propietario/manual', verifyToken, createReservaManual);

export default router;