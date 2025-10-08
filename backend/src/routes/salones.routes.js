import express from 'express';
import {
  getSalones,
  getSalonesByBounds, // NUEVA FUNCIÓN
  getSalonById,
  getSalonesByPropietario,
  createSalon,
  updateSalon,
  deleteSalon,
  getAllEtiquetas,
  updateSalonEtiquetas,
  addFotoToSalon,
  deleteFotoFromSalon,
  updateFotoPrincipal
} from '../controllers/salones.controller.js';
import {
  getTurnosBySalon,
  getTurnosDisponiblesPorFecha,
  createTurno,
  updateTurno,
  deleteTurno
} from '../controllers/turnos.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Rutas públicas
// IMPORTANTE: Las rutas específicas deben ir ANTES de las rutas con parámetros dinámicos (:id)
router.get('/by-bounds', getSalonesByBounds); // NUEVA RUTA - ANTES de /:id
router.get('/etiquetas', getAllEtiquetas);
router.get('/', getSalones);
router.get('/:id', getSalonById); // Esta debe ser la ÚLTIMA ruta GET

// Rutas públicas de turnos
router.get('/:salonId/turnos', getTurnosBySalon);
router.get('/:salonId/turnos/disponibilidad/:fecha', getTurnosDisponiblesPorFecha);

// Rutas protegidas - requieren autenticación
router.get('/propietario/mis-salones', verifyToken, getSalonesByPropietario);
router.post('/', verifyToken, createSalon);
router.put('/:id', verifyToken, updateSalon);
router.delete('/:id', verifyToken, deleteSalon);

// Rutas para etiquetas
router.put('/:id/etiquetas', verifyToken, updateSalonEtiquetas);

// Rutas para fotos
router.post('/:id/fotos', verifyToken, addFotoToSalon);
router.delete('/:id/fotos/:fotoId', verifyToken, deleteFotoFromSalon);
router.put('/:id/fotos/:fotoId/principal', verifyToken, updateFotoPrincipal);

// Rutas para turnos (protegidas - solo propietario)
router.post('/:salonId/turnos', verifyToken, createTurno);
router.put('/:salonId/turnos/:turnoId', verifyToken, updateTurno);
router.delete('/:salonId/turnos/:turnoId', verifyToken, deleteTurno);

export default router;