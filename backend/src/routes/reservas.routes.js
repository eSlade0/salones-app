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
  createReservaManual,
  aprobarReservaManual,
  rechazarReservaManual,
  procesarPagoFicticio
} from '../controllers/reservas.controller.js';

const router = Router();

// ===== RUTAS PÚBLICAS =====
router.get('/salon/:salonId/disponibilidad/:fecha', getDisponibilidadSalon);
router.get('/salon/:salonId/fechas-ocupadas', getFechasOcupadas);

// ===== RUTAS PROTEGIDAS (CLIENTES) =====
router.post('/', verifyToken, createReserva);
router.get('/mis-reservas', verifyToken, getReservasCliente);
router.get('/:id', verifyToken, getReservaById); // Cliente puede ver su propia reserva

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

// 🆕 Rutas para aprobar/rechazar reservas manuales
router.patch('/propietario/reservas/:id/aprobar', verifyToken, aprobarReservaManual);
router.patch('/propietario/reservas/:id/rechazar', verifyToken, rechazarReservaManual);

// 🆕 Ruta para procesar pago ficticio
router.post('/pago-ficticio/:reservaId', procesarPagoFicticio);

export default router;