import { pool } from '../db.js';

export const resenasService = {
  // Verificar si el usuario tiene una reserva completada en el salón
  verificarReservaCompletada: async (usuarioId, salonId) => {
    const query = `
      SELECT id 
      FROM reservas 
      WHERE usuario_id = $1 
        AND salon_id = $2 
        AND estado = 'completada'
      LIMIT 1
    `;

    try {
      const result = await pool.query(query, [usuarioId, salonId]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Error en verificarReservaCompletada:', error);
      throw error;
    }
  },

  // Verificar si el usuario ya reseñó este salón
  verificarResenaExistente: async (usuarioId, salonId) => {
    const query = `
      SELECT id 
      FROM resenas 
      WHERE usuario_id = $1 AND salon_id = $2
      LIMIT 1
    `;

    try {
      const result = await pool.query(query, [usuarioId, salonId]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Error en verificarResenaExistente:', error);
      throw error;
    }
  },

  // Crear nueva reseña
  createResena: async (resenaData) => {
    const query = `
      INSERT INTO resenas (salon_id, usuario_id, puntuacion, comentario)
      VALUES ($1, $2, $3, $4)
      RETURNING 
        id,
        salon_id,
        usuario_id,
        puntuacion,
        comentario,
        created_at
    `;

    const { salon_id, usuario_id, puntuacion, comentario } = resenaData;

    try {
      const result = await pool.query(query, [
        salon_id,
        usuario_id,
        puntuacion,
        comentario
      ]);

      return result.rows[0];
    } catch (error) {
      console.error('Error en createResena:', error);
      throw error;
    }
  },

  // Obtener reseñas de un salón con información del usuario
  getResenasBySalon: async (salonId) => {
    const query = `
      SELECT 
        r.id,
        r.salon_id,
        r.usuario_id,
        r.puntuacion,
        r.comentario,
        r.created_at,
        u.nombre as usuario_nombre,
        u.apellido as usuario_apellido,
        u.avatar_url as usuario_avatar
      FROM resenas r
      INNER JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE r.salon_id = $1
      ORDER BY r.created_at DESC
    `;

    try {
      const result = await pool.query(query, [salonId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getResenasBySalon:', error);
      throw error;
    }
  },

  // Obtener reseña específica de un usuario para un salón
  getResenaUsuarioSalon: async (usuarioId, salonId) => {
    const query = `
      SELECT 
        r.id,
        r.salon_id,
        r.usuario_id,
        r.puntuacion,
        r.comentario,
        r.created_at
      FROM resenas r
      WHERE r.usuario_id = $1 AND r.salon_id = $2
      LIMIT 1
    `;

    try {
      const result = await pool.query(query, [usuarioId, salonId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en getResenaUsuarioSalon:', error);
      throw error;
    }
  },

  // Obtener reseña por ID
  getResenaById: async (resenaId) => {
    const query = `
      SELECT 
        id,
        salon_id,
        usuario_id,
        puntuacion,
        comentario,
        created_at
      FROM resenas
      WHERE id = $1
    `;

    try {
      const result = await pool.query(query, [resenaId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en getResenaById:', error);
      throw error;
    }
  },

  // Obtener todas las reseñas escritas por un usuario en particular
  getMisResenas: async (usuarioId) => {
    const query = `
      SELECT 
        r.id,
        r.salon_id,
        r.usuario_id,
        r.puntuacion,
        r.comentario,
        r.created_at,
        s.nombre as salon_nombre,
        s.direccion as salon_direccion
      FROM resenas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE r.usuario_id = $1
      ORDER BY r.created_at DESC
    `;

    try {
      const result = await pool.query(query, [usuarioId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getMisResenas:', error);
      throw error;
    }
  },

  // Actualizar reseña
  updateResena: async (resenaId, resenaData) => {
    const query = `
      UPDATE resenas
      SET 
        puntuacion = $1,
        comentario = $2
      WHERE id = $3
      RETURNING 
        id,
        salon_id,
        usuario_id,
        puntuacion,
        comentario,
        created_at
    `;

    const { puntuacion, comentario } = resenaData;

    try {
      const result = await pool.query(query, [puntuacion, comentario, resenaId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en updateResena:', error);
      throw error;
    }
  },

  // Eliminar reseña
  deleteResena: async (resenaId) => {
    const query = `
      DELETE FROM resenas 
      WHERE id = $1
      RETURNING id
    `;

    try {
      const result = await pool.query(query, [resenaId]);

      if (result.rows.length === 0) {
        throw new Error('Reseña no encontrada');
      }

      return { message: 'Reseña eliminada exitosamente' };
    } catch (error) {
      console.error('Error en deleteResena:', error);
      throw error;
    }
  },

  // Obtener estadísticas de reseñas de un salón
  getEstadisticasResenas: async (salonId) => {
    const query = `
      SELECT 
        COUNT(*) as total_resenas,
        COALESCE(AVG(puntuacion), 0) as promedio_puntuacion,
        COUNT(CASE WHEN puntuacion = 5 THEN 1 END) as cinco_estrellas,
        COUNT(CASE WHEN puntuacion = 4 THEN 1 END) as cuatro_estrellas,
        COUNT(CASE WHEN puntuacion = 3 THEN 1 END) as tres_estrellas,
        COUNT(CASE WHEN puntuacion = 2 THEN 1 END) as dos_estrellas,
        COUNT(CASE WHEN puntuacion = 1 THEN 1 END) as una_estrella
      FROM resenas
      WHERE salon_id = $1
    `;

    try {
      const result = await pool.query(query, [salonId]);
      const stats = result.rows[0];

      return {
        totalResenas: parseInt(stats.total_resenas) || 0,
        promedioPuntuacion: parseFloat(stats.promedio_puntuacion) || 0,
        distribucion: {
          5: parseInt(stats.cinco_estrellas) || 0,
          4: parseInt(stats.cuatro_estrellas) || 0,
          3: parseInt(stats.tres_estrellas) || 0,
          2: parseInt(stats.dos_estrellas) || 0,
          1: parseInt(stats.una_estrella) || 0
        }
      };
    } catch (error) {
      console.error('Error en getEstadisticasResenas:', error);
      throw error;
    }
  }
};