import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { buscarUsuarios } from '../controllers/usuarios.controller.js';

const router = Router();

// Búsqueda de usuarios (solo para propietarios)
router.get('/buscar', verifyToken, buscarUsuarios);

export default router;
