import { Router } from 'express';
import { reportesController } from '../controllers/reportes.controller.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// Rutas protegidas
router.use(verifyToken);

router.post('/', reportesController.crearReporte);
router.get('/', verifyToken, reportesController.obtenerReportes); // Idealmente agregar middleware de admin aquí
router.put('/:id/resolver', reportesController.resolverReporte); // Idealmente agregar middleware de admin aquí

export default router;
