import express from 'express';
import {
  getSalones,
  getSalonesByBounds,
  getSalonById,
  getSalonesByPropietario,
  createSalon,
  updateSalon,
  deleteSalon,
  getAllEtiquetas,
  updateSalonEtiquetas,
  deleteFotoFromSalon,
  updateFotoPrincipal,
  updateDescuento,
  getUbicacionesActivas
} from '../controllers/salones.controller.js';
import {
  uploadMultipleSalonPhotos
} from '../controllers/upload.controller.js';
import {
  getTurnosBySalon,
  getTurnosDisponiblesPorFecha,
  createTurno,
  updateTurno,
  deleteTurno
} from '../controllers/turnos.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { uploadSalonPhotos } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

// Rutas públicas
// IMPORTANTE: Las rutas específicas deben ir ANTES de las rutas con parámetros dinámicos (:id)
router.get('/by-bounds', getSalonesByBounds); // NUEVA RUTA - ANTES de /:id
router.get('/ubicaciones-activas', getUbicacionesActivas); // ANTES de /:id
router.get('/etiquetas', getAllEtiquetas);
router.get('/', getSalones);
router.get('/propietario/mis-salones', verifyToken, getSalonesByPropietario); // Rutas protegidas - requieren autenticación
router.get('/:id', getSalonById); // Esta debe ser la ÚLTIMA ruta GET
router.post('/', verifyToken, createSalon);
router.put('/:id', verifyToken, updateSalon);
router.delete('/:id', verifyToken, deleteSalon);

// Rutas para etiquetas
router.put('/:id/etiquetas', verifyToken, updateSalonEtiquetas);

// Ruta para descuentos
router.put('/:id/descuento', verifyToken, updateDescuento);

// Rutas para fotos
router.post('/:id/fotos', verifyToken, uploadSalonPhotos, uploadMultipleSalonPhotos);
router.delete('/:id/fotos/:fotoId', verifyToken, deleteFotoFromSalon);
router.put('/:id/fotos/:fotoId/principal', verifyToken, updateFotoPrincipal);

// Rutas para turnos
router.get('/:salonId/turnos', getTurnosBySalon); // Obtener todos los turnos de un salón
router.get('/:salonId/turnos/disponibilidad/:fecha', getTurnosDisponiblesPorFecha); // Obtener turnos disponibles para una fecha
router.post('/:salonId/turnos', verifyToken, createTurno); // Crear turno (protegido - solo propietario)
router.put('/:salonId/turnos/:turnoId', verifyToken, updateTurno); // Actualizar turno (protegido)
router.delete('/:salonId/turnos/:turnoId', verifyToken, deleteTurno); // Eliminar turno (protegido)

export default router;