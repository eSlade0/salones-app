import express from 'express';
import { 
  createDiaBloqueado,
  getDiasBloqueadosBySalon,
  getDiasBloqueadosByPropietario,
  deleteDiaBloqueado,
  isFechaBloqueada,
  getFechasBloqueadasEnRango
} from '../controllers/diasBloqueados.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ===== RUTAS PROTEGIDAS (Solo propietarios) =====

// Crear un día bloqueado para un salón específico
router.post('/salon/:salonId', verifyToken, createDiaBloqueado);

// Obtener días bloqueados de un salón específico
router.get('/salon/:salonId', verifyToken, getDiasBloqueadosBySalon);

// Obtener días bloqueados de todos los salones del propietario
router.get('/propietario', verifyToken, getDiasBloqueadosByPropietario);

// Eliminar un día bloqueado
router.delete('/:diaBloqueadoId', verifyToken, deleteDiaBloqueado);

// ===== RUTAS PÚBLICAS (Para verificar disponibilidad) =====

// Verificar si una fecha específica está bloqueada
router.get('/salon/:salonId/fecha/:fecha', isFechaBloqueada);

// Obtener fechas bloqueadas en un rango
router.get('/salon/:salonId/rango', getFechasBloqueadasEnRango);

export default router;
