import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import {
  crearPreferenciaPago,
  webhookMercadoPago,
  obtenerOpcionesPago,
  obtenerPagosReserva,
  verificarPagosExpirados
} from '../controllers/pagos.controller.js';

const router = Router();

// Crear preferencia de pago
router.post('/crear-preferencia', verifyToken, crearPreferenciaPago);

// Obtener opciones de pago para una reserva
router.get('/opciones/:reservaId', verifyToken, obtenerOpcionesPago);

// Obtener historial de pagos de una reserva
router.get('/historial/:reservaId', verifyToken, obtenerPagosReserva);

// Webhook de Mercado Pago (no requiere auth)
router.post('/webhook', webhookMercadoPago);

// Verificar pagos expirados (cron job)
router.post('/verificar-expirados', verificarPagosExpirados);

export default router;