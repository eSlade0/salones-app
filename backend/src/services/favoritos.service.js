import { pool } from '../db.js';

export const favoritosService = {
  // Obtener favoritos del cliente con información completa del salón
  getFavoritosByCliente: async (clienteId) => {
    const query = `
      SELECT 
        f.id as favorito_id,
        f.created_at as fecha_agregado,
        s.id as salon_id,
        s.nombre,
        s.provincia,
        s.departamento,
        s.localidad,
        s.direccion,
        s.descripcion,
        s.capacidad,
        COALESCE((SELECT MIN(precio) FROM turnos_salon WHERE salon_id = s.id AND activo = true), 0) as precio_base,
        s.lat,
        s.lng,
        (
          SELECT url 
          FROM salon_fotos 
          WHERE salon_id = s.id AND es_principal = true 
          LIMIT 1
        ) as imagen_principal,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', salon_fotos.id, 
                'url', salon_fotos.url, 
                'es_principal', salon_fotos.es_principal
              ) ORDER BY salon_fotos.es_principal DESC, salon_fotos.orden ASC
            )
            FROM salon_fotos
            WHERE salon_fotos.salon_id = s.id
          ), 
          '[]'::json
        ) as fotos,
        COALESCE(
          (
            SELECT AVG(puntuacion)
            FROM resenas
            WHERE salon_id = s.id
          ), 
          0
        ) as rating,
        (
          SELECT COUNT(*)
          FROM resenas
          WHERE salon_id = s.id
        ) as total_resenas
      FROM favoritos f
      INNER JOIN salones s ON f.salon_id = s.id
      WHERE f.usuario_id = $1
      ORDER BY f.created_at DESC
    `;

    try {
      const result = await pool.query(query, [clienteId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getFavoritosByCliente:', error);
      throw error;
    }
  },

  // Agregar salón a favoritos
  addFavorito: async (clienteId, salonId) => {
    // Verificar si ya existe el favorito
    const checkQuery = `
      SELECT id FROM favoritos 
      WHERE usuario_id = $1 AND salon_id = $2
    `;

    const checkResult = await pool.query(checkQuery, [clienteId, salonId]);

    if (checkResult.rows.length > 0) {
      throw new Error('Este salón ya existe en tus favoritos');
    }

    const query = `
      INSERT INTO favoritos (usuario_id, salon_id)
      VALUES ($1, $2)
      RETURNING id, usuario_id, salon_id, created_at
    `;

    try {
      const result = await pool.query(query, [clienteId, salonId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en addFavorito:', error);
      throw error;
    }
  },

  // Eliminar salón de favoritos
  removeFavorito: async (clienteId, salonId) => {
    const query = `
      DELETE FROM favoritos 
      WHERE usuario_id = $1 AND salon_id = $2
      RETURNING id
    `;

    try {
      const result = await pool.query(query, [clienteId, salonId]);

      if (result.rows.length === 0) {
        throw new Error('Favorito no encontrado');
      }

      return { message: 'Favorito eliminado exitosamente' };
    } catch (error) {
      console.error('Error en removeFavorito:', error);
      throw error;
    }
  },

  // Verificar si un salón está en favoritos
  checkFavorito: async (clienteId, salonId) => {
    const query = `
      SELECT id FROM favoritos 
      WHERE usuario_id = $1 AND salon_id = $2
    `;

    try {
      const result = await pool.query(query, [clienteId, salonId]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Error en checkFavorito:', error);
      throw error;
    }
  },

  // Toggle favorito (agregar si no existe, eliminar si existe)
  toggleFavorito: async (clienteId, salonId) => {
    const checkQuery = `
      SELECT id FROM favoritos 
      WHERE usuario_id = $1 AND salon_id = $2
    `;

    try {
      const checkResult = await pool.query(checkQuery, [clienteId, salonId]);

      if (checkResult.rows.length > 0) {
        // Ya existe, eliminarlo
        await pool.query(
          'DELETE FROM favoritos WHERE usuario_id = $1 AND salon_id = $2',
          [clienteId, salonId]
        );

        return {
          esFavorito: false,
          accion: 'eliminado'
        };
      } else {
        // No existe, agregarlo
        await pool.query(
          'INSERT INTO favoritos (usuario_id, salon_id) VALUES ($1, $2)',
          [clienteId, salonId]
        );

        return {
          esFavorito: true,
          accion: 'agregado'
        };
      }
    } catch (error) {
      console.error('Error en toggleFavorito:', error);
      throw error;
    }
  }
};