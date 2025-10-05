import express from 'express';
import {
  getFavoritosCliente,
  addFavorito,
  removeFavorito,
  checkFavorito,
  toggleFavorito
} from '../controllers/favoritos.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Obtener mis favoritos
router.get('/mis-favoritos', getFavoritosCliente);

// Toggle favorito (agregar o quitar)
router.post('/toggle', toggleFavorito);

// Agregar a favoritos
router.post('/', addFavorito);

// Verificar si un salón está en favoritos
router.get('/check/:salonId', checkFavorito);

// Eliminar de favoritos
router.delete('/:salonId', removeFavorito);

export default router;