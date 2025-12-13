import 'dotenv/config';

// Puerto del servidor
export const PORT = process.env.PORT ?? 4000;

// Configuración de la base de datos
export const DB_CONFIG = {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT ?? 5432),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
};

// Configuración de Email
export const EMAIL_CONFIG = {
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true para 465, false para 587
  user: process.env.EMAIL_USER,
  pass: process.env.EMAIL_PASS, // 🔹 Debe coincidir con email.service.js
  from: process.env.EMAIL_USER, // Usar el mismo email como remitente
  fromName: process.env.EMAIL_FROM_NAME || 'Eventum - Sistema de Reservas'
};

// URL del frontend
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Configuración de JWT (si la usas)
export const JWT_SECRET = process.env.JWT_SECRET || 'tu-secreto-super-seguro-cambiar-en-produccion';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Configuración de archivos
export const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';
export const MAX_FILE_SIZE = process.env.MAX_FILE_SIZE || 5 * 1024 * 1024; // 5MB

// Configuración de MercadoPago (si lo usas)
export const MERCADOPAGO_ACCESS_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN;

// Exportación por defecto (objeto con todas las configs)
export default {
  port: PORT,
  database: DB_CONFIG,
  email: EMAIL_CONFIG,
  frontendUrl: FRONTEND_URL,
  jwt: {
    secret: JWT_SECRET,
    expiresIn: JWT_EXPIRES_IN
  },
  upload: {
    path: UPLOAD_PATH,
    maxSize: MAX_FILE_SIZE
  },
  mercadopago: {
    accessToken: MERCADOPAGO_ACCESS_TOKEN
  }
};