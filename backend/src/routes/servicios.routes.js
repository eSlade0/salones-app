import express from 'express';
import { getAllServicios, getServiciosBySalon, updateSalonServicios } from '../controllers/servicios.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Rutas públicas
router.get('/', getAllServicios);
router.get('/salon/:salonId', getServiciosBySalon);

// Rutas protegidas
router.put('/salon/:salonId', verifyToken, updateSalonServicios);

export default router;