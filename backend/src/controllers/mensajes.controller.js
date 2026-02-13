import { mensajesService } from '../services/mensajes.service.js';
import { getFileUrl } from '../middlewares/uploadMiddleware.js';

// Iniciar o obtener conversación (cliente envía mensaje inicial)
export const iniciarConversacion = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const { salon_id, mensaje } = req.body;

    if (!salon_id || !mensaje) {
      return res.status(400).json({ error: 'salon_id y mensaje son requeridos' });
    }

    // Obtener información del salón y propietario
    const infoSalon = await mensajesService.obtenerInfoSalon(salon_id);

    if (!infoSalon) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    // Obtener o crear conversación
    const conversacion = await mensajesService.obtenerOCrearConversacion(
      salon_id,
      clienteId,
      infoSalon.propietario_id
    );

    // Enviar el mensaje inicial
    const nuevoMensaje = await mensajesService.enviarMensaje(
      conversacion.id,
      clienteId,
      mensaje,
      'texto',
      null,
      null
    );

    res.status(201).json({
      conversacion: {
        id: conversacion.id,
        salon_id: conversacion.salon_id,
        cliente_id: conversacion.cliente_id,
        propietario_id: conversacion.propietario_id
      },
      mensaje: nuevoMensaje
    });
  } catch (error) {
    console.error('Error al iniciar conversación:', error);
    res.status(500).json({ error: 'Error al iniciar conversación' });
  }
};

// Enviar mensaje con soporte para imágenes
export const enviarMensaje = async (req, res) => {
  try {
    const remitenteId = req.user.id;
    const { conversacion_id, mensaje } = req.body;
    let tipoMensaje = req.body.tipo || 'texto';

    if (!conversacion_id) {
      return res.status(400).json({ error: 'conversacion_id es requerido' });
    }

    // Si hay un archivo subido, es una imagen
    let urlArchivo = null;
    let nombreArchivo = null;

    if (req.file) {
      urlArchivo = getFileUrl(req.file.filename, 'mensajes');
      nombreArchivo = req.file.originalname;
      tipoMensaje = 'imagen';
    }

    // Si no hay archivo ni mensaje de texto, error
    if (!urlArchivo && (!mensaje || mensaje.trim() === '')) {
      return res.status(400).json({ error: 'Debes enviar un mensaje de texto o una imagen' });
    }

    // Verificar que el usuario pertenece a la conversación
    const { pool } = await import('../db.js');
    const verificarQuery = `
      SELECT * FROM conversaciones
      WHERE id = $1 AND (propietario_id = $2 OR cliente_id = $2)
    `;

    const verificarResult = await pool.query(verificarQuery, [conversacion_id, remitenteId]);

    if (verificarResult.rows.length === 0) {
      return res.status(403).json({ error: 'No tienes permisos para esta conversación' });
    }

    const nuevoMensaje = await mensajesService.enviarMensaje(
      conversacion_id,
      remitenteId,
      mensaje || '📸 Imagen',
      tipoMensaje,
      urlArchivo,
      nombreArchivo
    );

    res.status(201).json(nuevoMensaje);
  } catch (error) {
    console.error('Error al enviar mensaje:', error);
    res.status(500).json({ error: 'Error al enviar mensaje' });
  }
};

// Obtener conversaciones del propietario
export const obtenerConversacionesPropietario = async (req, res) => {
  try {
    const propietarioId = req.user.id;
    console.log('Obteniendo conversaciones para propietario:', propietarioId);

    const conversaciones = await mensajesService.obtenerConversacionesPropietario(propietarioId);
    console.log('Conversaciones encontradas:', conversaciones.length);

    res.json(conversaciones);
  } catch (error) {
    console.error('Error al obtener conversaciones:', error);
    res.status(500).json({ error: 'Error al obtener conversaciones', details: error.message });
  }
};

// Obtener conversaciones del cliente
export const obtenerConversacionesCliente = async (req, res) => {
  try {
    const clienteId = req.user.id;

    const conversaciones = await mensajesService.obtenerConversacionesCliente(clienteId);

    res.json(conversaciones);
  } catch (error) {
    console.error('Error al obtener conversaciones:', error);
    res.status(500).json({ error: 'Error al obtener conversaciones' });
  }
};

// Obtener mensajes de una conversación
export const obtenerMensajes = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { conversacion_id } = req.params;

    // Verificar que el usuario pertenece a la conversación
    const { pool } = await import('../db.js');
    const verificarQuery = `
      SELECT * FROM conversaciones
      WHERE id = $1 AND (propietario_id = $2 OR cliente_id = $2)
    `;

    const verificarResult = await pool.query(verificarQuery, [conversacion_id, usuarioId]);

    // Permitir acceso si es el usuario es participante O si es administrador (rol 1)
    if (verificarResult.rows.length === 0 && req.user.role !== 1) {
      return res.status(403).json({ error: 'No tienes permisos para esta conversación' });
    }

    const mensajes = await mensajesService.obtenerMensajes(conversacion_id, usuarioId);

    res.json(mensajes);
  } catch (error) {
    console.error('Error al obtener mensajes:', error);
    res.status(500).json({ error: 'Error al obtener mensajes' });
  }
};

// Toggle destacar conversación (solo propietario)
export const toggleDestacar = async (req, res) => {
  try {
    const propietarioId = req.user.id;
    const { conversacion_id } = req.params;

    const conversacion = await mensajesService.toggleDestacar(conversacion_id, propietarioId);

    res.json(conversacion);
  } catch (error) {
    console.error('Error al destacar conversación:', error);
    if (error.message.includes('no encontrada')) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error al destacar conversación' });
  }
};

// Archivar conversación
export const archivarConversacion = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { conversacion_id } = req.params;

    const conversacion = await mensajesService.archivarConversacion(conversacion_id, usuarioId);

    res.json(conversacion);
  } catch (error) {
    console.error('Error al archivar conversación:', error);
    if (error.message.includes('no encontrada')) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error al archivar conversación' });
  }
};
// Marcar mensajes como leídos
export const marcarComoLeido = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { conversacion_id } = req.params;

    // Verificar permisos
    const { pool } = await import('../db.js');
    const verificarQuery = `
      SELECT * FROM conversaciones
      WHERE id = $1 AND (propietario_id = $2 OR cliente_id = $2)
    `;

    const verificarResult = await pool.query(verificarQuery, [conversacion_id, usuarioId]);

    if (verificarResult.rows.length === 0) {
      return res.status(403).json({ error: 'No tienes permisos para esta conversación' });
    }

    const cantidadLeidos = await mensajesService.marcarMensajesComoLeidos(conversacion_id, usuarioId);

    res.json({ message: 'Mensajes marcados como leídos', count: cantidadLeidos });
  } catch (error) {
    console.error('Error al marcar como leído:', error);
    res.status(500).json({ error: 'Error al marcar mensajes como leídos' });
  }
};
