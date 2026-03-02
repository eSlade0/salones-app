import express from 'express';
import {
    getDescuentosBySalon,
    getAllDescuentosBySalon,
    createDescuento,
    updateDescuento,
    deleteDescuento
} from '../controllers/descuentos.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Rutas públicas
router.get('/:salonId/descuentos', getDescuentosBySalon);

// Rutas protegidas (propietario)
router.get('/:salonId/descuentos/all', verifyToken, getAllDescuentosBySalon);
router.post('/:salonId/descuentos', verifyToken, createDescuento);
router.put('/:salonId/descuentos/:id', verifyToken, updateDescuento);
router.delete('/:salonId/descuentos/:id', verifyToken, deleteDescuento);

export default router;
