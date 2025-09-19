// src/middlewares/uploadMiddleware.js
import multer from 'multer';
import path from 'path';

// Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/dni/'); // Carpeta donde se guardan los archivos
  },
  filename: (req, file, cb) => {
    // Generar nombre único: timestamp_tipoDNI_originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const tipoArchivo = file.fieldname; // 'foto_dni_frente' o 'foto_dni_dorso'
    const extension = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}_${tipoArchivo}${extension}`);
  }
});

// Filtro de archivos - solo imágenes
const fileFilter = (req, file, cb) => {
  // Verificar que sea una imagen
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos de imagen'), false);
  }
};

// Configuración de multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB máximo
  },
  fileFilter: fileFilter
});

// Middleware específico para el registro
export const uploadDNI = upload.fields([
  { name: 'foto_dni_frente', maxCount: 1 },
  { name: 'foto_dni_dorso', maxCount: 1 }
]);

// Middleware para manejar errores de multer
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'El archivo es demasiado grande (máximo 5MB)' });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Campo de archivo no esperado' });
    }
  }
  
  if (error.message === 'Solo se permiten archivos de imagen') {
    return res.status(400).json({ error: error.message });
  }
  
  next(error);
};