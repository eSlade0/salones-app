import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { buscarUsuarios, actualizarPerfil, actualizarNotificaciones } from '../controllers/usuarios.controller.js';

const router = Router();

// Búsqueda de usuarios (solo para propietarios)
router.get('/buscar', verifyToken, buscarUsuarios);

// Actualizar perfil
router.put('/perfil', verifyToken, actualizarPerfil);

// Actualizar notificaciones (solo propietarios)
router.put('/notificaciones', verifyToken, actualizarNotificaciones);

export default router;
