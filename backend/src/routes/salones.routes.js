import express from 'express';
import { 
  getSalones, 
  getSalonById, 
  getSalonesByPropietario, 
  createSalon, 
  updateSalon, 
  deleteSalon 
} from '../controllers/salones.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Rutas públicas
router.get('/', getSalones);
router.get('/:id', getSalonById);

// Rutas protegidas - requieren autenticación
router.get('/propietario/mis-salones', verifyToken, getSalonesByPropietario);
router.post('/', verifyToken, createSalon);
router.put('/:id', verifyToken, updateSalon);
router.delete('/:id', verifyToken, deleteSalon);

export default router;