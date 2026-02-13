import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { verifyAdmin } from '../middlewares/adminMiddleware.js';
import {
    // Endpoint autenticado (usuario)
    crearPregunta,

    // Endpoints admin
    getTodasLasPreguntas,
    actualizarEstado,
    toggleEstado,
    responderPregunta,
    eliminarPregunta,
    getEstadisticas
} from '../controllers/preguntasUsuarios.controller.js';

const router = Router();

/**
 * ========================================
 * RUTA AUTENTICADA (Cualquier usuario)
 * ========================================
 */
router.post('/', verifyToken, crearPregunta);

/**
 * ========================================
 * RUTAS ADMIN (requieren autenticación admin)
 * ========================================
 */
router.get('/', verifyAdmin, getTodasLasPreguntas);
router.get('/estadisticas', verifyAdmin, getEstadisticas);
router.put('/:id/estado', verifyAdmin, actualizarEstado);
router.put('/:id/toggle', verifyAdmin, toggleEstado);
router.put('/:id/responder', verifyAdmin, responderPregunta);
router.delete('/:id', verifyAdmin, eliminarPregunta);

export default router;
