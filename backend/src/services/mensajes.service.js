import { pool } from '../db.js';

export const mensajesService = {
  // Obtener o crear una conversación
  obtenerOCrearConversacion: async (salonId, clienteId, propietarioId) => {
    // Primero intentar obtener la conversación existente
    const queryExistente = `
      SELECT * FROM conversaciones
      WHERE salon_id = $1 AND cliente_id = $2 AND propietario_id = $3
    `;

    const resultExistente = await pool.query(queryExistente, [salonId, clienteId, propietarioId]);

    if (resultExistente.rows.length > 0) {
      return resultExistente.rows[0];
    }

    // Si no existe, crear una nueva
    const queryCrear = `
      INSERT INTO conversaciones (salon_id, cliente_id, propietario_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const resultCrear = await pool.query(queryCrear, [salonId, clienteId, propietarioId]);
    return resultCrear.rows[0];
  },

  // Enviar un mensaje
  enviarMensaje: async (conversacionId, remitenteId, mensaje, tipo = 'texto', urlArchivo = null, nombreArchivo = null) => {
    const query = `
      INSERT INTO mensajes (conversacion_id, remitente_id, contenido, tipo, archivo_url, archivo_nombre)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const result = await pool.query(query, [conversacionId, remitenteId, mensaje, tipo, urlArchivo, nombreArchivo]);

    // Actualizar último mensaje en la conversación
    await pool.query(`
      UPDATE conversaciones
      SET ultimo_mensaje = $1, fecha_ultimo_mensaje = CURRENT_TIMESTAMP
      WHERE id = $2
    `, [mensaje, conversacionId]);

    return result.rows[0];
  },

  // Obtener conversaciones de un propietario
  obtenerConversacionesPropietario: async (propietarioId) => {
    const query = `
      SELECT 
        c.id,
        c.salon_id,
        c.cliente_id,
        c.propietario_id,
        c.archivado_propietario,
        c.destacado_propietario,
        c.fecha_ultimo_mensaje,
        c.ultimo_mensaje,
        c.created_at,
        c.updated_at,
        s.nombre as salon_nombre,
        s.direccion as salon_direccion,
        u.nombre as cliente_nombre,
        u.apellido as cliente_apellido,
        u.email as cliente_email,
        u.telefono as cliente_telefono,
        (
          SELECT COUNT(*)::INTEGER
          FROM mensajes 
          WHERE conversacion_id = c.id 
          AND remitente_id != $1 
          AND leido = false
        ) as no_leidos
      FROM conversaciones c
      INNER JOIN salones s ON c.salon_id = s.id
      INNER JOIN usuarios u ON c.cliente_id = u.usuario_id
      WHERE c.propietario_id = $1 AND (c.archivado_propietario = false OR c.archivado_propietario IS NULL)
      ORDER BY c.fecha_ultimo_mensaje DESC NULLS LAST, c.updated_at DESC
    `;

    try {
      console.log('Ejecutando query para propietario ID:', propietarioId);
      const result = await pool.query(query, [propietarioId]);
      console.log('Resultados encontrados:', result.rows.length);
      return result.rows;
    } catch (error) {
      console.error('Error en obtenerConversacionesPropietario:', error);
      throw error;
    }
  },

  // Obtener conversaciones de un cliente
  obtenerConversacionesCliente: async (clienteId) => {
    const query = `
      SELECT 
        c.id,
        c.salon_id,
        c.cliente_id,
        c.propietario_id,
        c.archivado_cliente,
        c.destacado_cliente,
        c.fecha_ultimo_mensaje,
        c.ultimo_mensaje,
        c.created_at,
        c.updated_at,
        s.nombre as salon_nombre,
        s.direccion as salon_direccion,
        u.nombre as propietario_nombre,
        u.apellido as propietario_apellido,
        u.email as propietario_email,
        u.telefono as propietario_telefono,
        (
          SELECT COUNT(*) 
          FROM mensajes 
          WHERE conversacion_id = c.id 
          AND remitente_id != $1 
          AND leido = false
        ) as no_leidos
      FROM conversaciones c
      INNER JOIN salones s ON c.salon_id = s.id
      INNER JOIN usuarios u ON c.propietario_id = u.usuario_id
      WHERE c.cliente_id = $1 AND c.archivado_cliente = false
      ORDER BY c.fecha_ultimo_mensaje DESC NULLS LAST, c.updated_at DESC
    `;

    const result = await pool.query(query, [clienteId]);
    return result.rows;
  },

  // Obtener mensajes de una conversación
  obtenerMensajes: async (conversacionId, usuarioId) => {
    // Marcar mensajes como leídos cuando el usuario los ve
    await pool.query(`
      UPDATE mensajes
      SET leido = true, fecha_leido = CURRENT_TIMESTAMP
      WHERE conversacion_id = $1 
      AND remitente_id != $2 
      AND leido = false
    `, [conversacionId, usuarioId]);

    // Obtener los mensajes
    const query = `
      SELECT 
        m.id,
        m.conversacion_id,
        m.remitente_id,
        m.contenido as mensaje,
        m.tipo,
        m.archivo_url,
        m.archivo_nombre,
        m.respondiendo_a,
        m.leido,
        m.fecha_leido,
        m.created_at,
        u.nombre as remitente_nombre,
        u.apellido as remitente_apellido
      FROM mensajes m
      INNER JOIN usuarios u ON m.remitente_id = u.usuario_id
      WHERE m.conversacion_id = $1
      ORDER BY m.created_at ASC
    `;

    const result = await pool.query(query, [conversacionId]);
    return result.rows;
  },

  // Marcar mensajes como leídos
  marcarMensajesComoLeidos: async (conversacionId, usuarioId) => {
    const query = `
      UPDATE mensajes
      SET leido = true
      WHERE conversacion_id = $1
      AND remitente_id != $2
      AND leido = false
    `;

    try {
      const result = await pool.query(query, [conversacionId, usuarioId]);
      return result.rowCount;
    } catch (error) {
      console.error('Error en marcarMensajesComoLeidos:', error);
      throw error;
    }
  },

  // Marcar conversación como destacada/no destacada
  toggleDestacar: async (conversacionId, propietarioId) => {
    // Verificar que la conversación pertenece al propietario
    const verificarQuery = `
      SELECT destacado_propietario FROM conversaciones
      WHERE id = $1 AND propietario_id = $2
    `;

    const verificarResult = await pool.query(verificarQuery, [conversacionId, propietarioId]);

    if (verificarResult.rows.length === 0) {
      throw new Error('Conversación no encontrada o sin permisos');
    }

    const nuevoEstado = !verificarResult.rows[0].destacado_propietario;

    const updateQuery = `
      UPDATE conversaciones
      SET destacado_propietario = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND propietario_id = $3
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [nuevoEstado, conversacionId, propietarioId]);
    return result.rows[0];
  },

  // Archivar conversación
  archivarConversacion: async (conversacionId, usuarioId) => {
    // Verificar que la conversación pertenece al usuario y determinar su rol
    const verificarQuery = `
      SELECT propietario_id, cliente_id FROM conversaciones
      WHERE id = $1
    `;

    const verificarResult = await pool.query(verificarQuery, [conversacionId]);

    if (verificarResult.rows.length === 0) {
      throw new Error('Conversación no encontrada');
    }

    const { propietario_id, cliente_id } = verificarResult.rows[0];

    if (usuarioId !== propietario_id && usuarioId !== cliente_id) {
      throw new Error('Sin permisos para esta conversación');
    }

    // Actualizar el campo de archivado correspondiente
    let updateQuery;
    if (usuarioId === propietario_id) {
      updateQuery = `
        UPDATE conversaciones
        SET archivado_propietario = true, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;
    } else {
      updateQuery = `
        UPDATE conversaciones
        SET archivado_cliente = true, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;
    }

    const result = await pool.query(updateQuery, [conversacionId]);
    return result.rows[0];
  },

  // Obtener información del salón y propietario para iniciar conversación
  obtenerInfoSalon: async (salonId) => {
    const query = `
      SELECT 
        s.id as salon_id,
        s.nombre as salon_nombre,
        s.usuario_id as propietario_id,
        u.nombre as propietario_nombre,
        u.apellido as propietario_apellido,
        u.email as propietario_email,
        u.telefono as propietario_telefono
      FROM salones s
      INNER JOIN usuarios u ON s.usuario_id = u.usuario_id
      WHERE s.id = $1
    `;

    const result = await pool.query(query, [salonId]);
    return result.rows[0];
  }
};

