import express from 'express';
import {
  // Endpoints para propietarios
  getReservasByPropietario,
  getReservaById,
  updateEstadoReserva,
  getEstadisticasReservas,
  getReservasProximas,
  verificarDisponibilidad,
  getReservasSalonMes,
 
  // Endpoints para clientes
  createReserva,
  getReservasCliente,
  getDisponibilidadSalon,
  getFechasOcupadas
} from '../controllers/reservas.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// ===== RUTAS PARA PROPIETARIOS (PRIMERO - MÁS ESPECÍFICAS) =====

// Obtener estadísticas de reservas
router.get('/propietario/estadisticas', getEstadisticasReservas);

// Obtener reservas próximas
router.get('/propietario/proximas', getReservasProximas);

// Obtener todas las reservas del propietario
router.get('/propietario/mis-reservas', getReservasByPropietario);

// Verificar disponibilidad (para propietarios)
router.get('/verificar-disponibilidad', verificarDisponibilidad);

// Obtener reservas de un salón en un mes específico (para calendario)
router.get('/salon/:salonId/mes/:año/:mes', getReservasSalonMes);

// ===== RUTAS PARA CLIENTES =====

// Obtener mis reservas (como cliente)
router.get('/cliente/mis-reservas', getReservasCliente);

// Obtener disponibilidad de un salón en una fecha específica
router.get('/disponibilidad/:salonId/:fecha', getDisponibilidadSalon);

// Obtener fechas ocupadas de un salón (para calendario público)
router.get('/fechas-ocupadas/:salonId', getFechasOcupadas);

// Crear nueva reserva
router.post('/', createReserva);

// ===== RUTAS COMUNES (AL FINAL - MÁS GENÉRICAS) =====

// Actualizar estado de una reserva (solo propietarios)
router.put('/:id/estado', updateEstadoReserva);

// Obtener una reserva específica
router.get('/:id', getReservaById);

export default router;