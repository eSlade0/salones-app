// src/routes/upload.routes.js
import express from 'express';
import { 
  uploadSalonPhoto, 
  uploadMultipleSalonPhotos 
} from '../controllers/upload.controller.js';
import { 
  uploadSalonPhoto as uploadSalonPhotoMiddleware, 
  uploadSalonPhotos as uploadSalonPhotosMiddleware,
  handleUploadError 
} from '../middlewares/uploadMiddleware.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Subir una sola foto a un salón
router.post('/salones/:id/foto', 
  verifyToken, 
  uploadSalonPhotoMiddleware,
  handleUploadError,
  uploadSalonPhoto
);

// Subir múltiples fotos a un salón
router.post('/salones/:id/fotos',
  verifyToken,
  uploadSalonPhotosMiddleware,
  handleUploadError,
  uploadMultipleSalonPhotos
);

export default router;