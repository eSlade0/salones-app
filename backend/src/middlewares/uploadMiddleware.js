// src/middlewares/uploadMiddleware.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Asegurar que las carpetas existan
const ensureDirectoryExists = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Configuración de almacenamiento para DNI
const dniStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/dni/';
    ensureDirectoryExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const tipoArchivo = file.fieldname;
    const extension = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}_${tipoArchivo}${extension}`);
  }
});

// Configuración de almacenamiento para fotos de salones
const salonStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/salones/';
    ensureDirectoryExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `salon_${uniqueSuffix}${extension}`);
  }
});

// Filtro de archivos - solo imágenes
const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    // Verificar tipos específicos permitidos
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos JPG, PNG o WebP'), false);
    }
  } else {
    cb(new Error('Solo se permiten archivos de imagen'), false);
  }
};

// Configuración para DNI
const uploadDNIConfig = multer({
  storage: dniStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB máximo
  },
  fileFilter: imageFilter
});

// Configuración para fotos de salones
const uploadSalonConfig = multer({
  storage: salonStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB máximo para fotos de salones
  },
  fileFilter: imageFilter
});

// Configuración de almacenamiento para mensajes
const mensajesStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/mensajes/';
    ensureDirectoryExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `mensaje_${uniqueSuffix}${extension}`);
  }
});

// Configuración para mensajes
const uploadMensajesConfig = multer({
  storage: mensajesStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB máximo para imágenes en mensajes
  },
  fileFilter: imageFilter
});

// Middleware específico para el registro
export const uploadDNI = uploadDNIConfig.fields([
  { name: 'foto_dni_frente', maxCount: 1 },
  { name: 'foto_dni_dorso', maxCount: 1 }
]);

// Middleware para una sola foto de salón
export const uploadSalonPhoto = uploadSalonConfig.single('foto');

// Middleware para múltiples fotos de salón
export const uploadSalonPhotos = uploadSalonConfig.array('fotos', 10); // Máximo 10 fotos

// Middleware para imágenes de mensajes
export const uploadMensajeImagen = uploadMensajesConfig.single('imagen');

// Middleware para manejar errores de multer
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        error: 'El archivo es demasiado grande (máximo 10MB para fotos de salones, 5MB para DNI)' 
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Campo de archivo no esperado' });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Demasiados archivos. Máximo 10 fotos por salón' });
    }
  }
  
  if (error.message === 'Solo se permiten archivos de imagen' || 
      error.message === 'Solo se permiten archivos JPG, PNG o WebP') {
    return res.status(400).json({ error: error.message });
  }
  
  next(error);
};

// Función helper para generar URL de archivo
export const getFileUrl = (filename, tipo = 'salones') => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:4000';
  return `${baseUrl}/uploads/${tipo}/${filename}`;
};

// Función helper para eliminar archivo del sistema
export const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error al eliminar archivo:', error);
    return false;
  }
};