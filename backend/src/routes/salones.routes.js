import { Router } from 'express';
import { getSalones } from '../controllers/salones.controller.js';


const router = Router();


// GET /api/salones?q=...&localidad=...&capacidad_min=...&capacidad_max=...&page=1&pageSize=12
router.get('/', getSalones);


export default router;