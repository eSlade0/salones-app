import express from 'express';
import { getSalones, getSalonById } from '../controllers/salones.controller.js';

const router = express.Router();

router.get('/', getSalones);
router.get('/:id', getSalonById);

export default router;