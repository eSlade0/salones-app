import { pool } from '../db.js';

export const salonesService = {
  getSalonesConFiltros: async (filtros) => {
    let query = `
      SELECT 
        id,
        usuario_id,
        nombre,
        provincia,
        departamento,
        localidad,
        direccion,
        descripcion,
        capacidad,
        precio_base,
        lat,
        lng,
        created_at,
        updated_at
      FROM salones 
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 1;

    if (filtros.provincia) {
      query += ` AND provincia = $${paramCount}`;
      params.push(filtros.provincia);
      paramCount++;
    }

    if (filtros.departamento) {
      query += ` AND departamento = $${paramCount}`;
      params.push(filtros.departamento);
      paramCount++;
    }

    if (filtros.localidad) {
      query += ` AND localidad = $${paramCount}`;
      params.push(filtros.localidad);
      paramCount++;
    }

    if (filtros.capacidadMin) {
      query += ` AND capacidad >= $${paramCount}`;
      params.push(filtros.capacidadMin);
      paramCount++;
    }

    if (filtros.capacidadMax) {
      query += ` AND capacidad <= $${paramCount}`;
      params.push(filtros.capacidadMax);
      paramCount++;
    }

    if (filtros.precioMax) {
      query += ` AND precio_base <= $${paramCount}`;
      params.push(filtros.precioMax);
      paramCount++;
    }

    query += ` ORDER BY created_at DESC`;

    try {
      const result = await pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Error en getSalonesConFiltros:', error);
      throw error;
    }
  },

  getSalonById: async (id) => {
    const query = `
      SELECT 
        id,
        usuario_id,
        nombre,
        provincia,
        departamento,
        localidad,
        direccion,
        descripcion,
        capacidad,
        precio_base,
        lat,
        lng,
        created_at,
        updated_at
      FROM salones 
      WHERE id = $1
    `;
    
    try {
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en getSalonById:', error);
      throw error;
    }
  }
};