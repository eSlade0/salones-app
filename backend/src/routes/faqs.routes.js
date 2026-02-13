import { Router } from 'express';
import { verifyAdmin } from '../middlewares/adminMiddleware.js';
import {
    // Endpoints públicos
    getFaqsPublicas,
    getFaqPorId,

    // Endpoints admin
    getAllFaqs,
    crearFaq,
    actualizarFaq,
    eliminarFaq,
    reordenarFaqs,
    toggleFaqActiva
} from '../controllers/faqs.controller.js';

const router = Router();

/**
 * ========================================
 * RUTAS PÚBLICAS
 * ========================================
 */
router.get('/publicas', getFaqsPublicas);
router.get('/:id', getFaqPorId);

/**
 * ========================================
 * RUTAS ADMIN (requieren autenticación)
 * ========================================
 */
router.get('/', verifyAdmin, getAllFaqs);
router.post('/', verifyAdmin, crearFaq);
router.put('/reordenar', verifyAdmin, reordenarFaqs);
router.put('/:id', verifyAdmin, actualizarFaq);
router.put('/:id/toggle', verifyAdmin, toggleFaqActiva);
router.delete('/:id', verifyAdmin, eliminarFaq);

export default router;
