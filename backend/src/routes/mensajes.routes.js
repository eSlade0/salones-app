import express from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import {
  iniciarConversacion,
  enviarMensaje,
  obtenerConversacionesPropietario,
  obtenerConversacionesCliente,
  obtenerMensajes,
  toggleDestacar,
  archivarConversacion,
  marcarComoLeido
} from '../controllers/mensajes.controller.js';
import { uploadMensajeImagen, handleUploadError } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Iniciar una nueva conversación (cliente)
router.post('/iniciar', iniciarConversacion);

// Enviar un mensaje (con soporte para imágenes)
router.post('/enviar', uploadMensajeImagen, handleUploadError, enviarMensaje);

// Obtener conversaciones del propietario
router.get('/propietario/conversaciones', obtenerConversacionesPropietario);

// Obtener conversaciones del cliente
router.get('/cliente/conversaciones', obtenerConversacionesCliente);

// Obtener mensajes de una conversación
router.get('/conversacion/:conversacion_id/mensajes', obtenerMensajes);

// Toggle destacar conversación (solo propietario)
router.patch('/conversacion/:conversacion_id/destacar', toggleDestacar);

// Archivar conversación
router.patch('/conversacion/:conversacion_id/archivar', archivarConversacion);

// Marcar mensajes como leídos
router.patch('/conversacion/:conversacion_id/leido', marcarComoLeido);

export default router;

