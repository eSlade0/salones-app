import express from 'express';
import { 
  getSalones, 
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
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Rutas públicas
router.get('/', getSalones);
router.get('/etiquetas', getAllEtiquetas); // Para obtener todas las etiquetas disponibles
router.get('/:id', getSalonById);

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

export default router;