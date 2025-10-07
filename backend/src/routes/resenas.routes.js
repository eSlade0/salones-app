import express from 'express';
import {
  createResena,
  getResenasBySalon,
  getResenaUsuario,
  updateResena,
  deleteResena,
  checkPuedeResenar,
  getEstadisticasResenas
} from '../controllers/resenas.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Rutas públicas (sin autenticación)
// Obtener reseñas de un salón
router.get('/salon/:salonId', getResenasBySalon);

// Obtener estadísticas de reseñas de un salón
router.get('/salon/:salonId/estadisticas', getEstadisticasResenas);

// Rutas protegidas (requieren autenticación)
router.use(verifyToken);

// Crear nueva reseña
router.post('/', createResena);

// Verificar si el usuario puede reseñar un salón
router.get('/check/:salonId', checkPuedeResenar);

// Obtener reseña del usuario para un salón específico
router.get('/usuario/:salonId', getResenaUsuario);

// Actualizar reseña propia
router.put('/:id', updateResena);

// Eliminar reseña propia
router.delete('/:id', deleteResena);

export default router;