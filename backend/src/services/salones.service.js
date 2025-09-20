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
  },

  // Nuevos métodos para el CRUD del propietario
  getSalonesByPropietario: async (usuarioId) => {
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
      WHERE usuario_id = $1
      ORDER BY created_at DESC
    `;
    
    try {
      const result = await pool.query(query, [usuarioId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getSalonesByPropietario:', error);
      throw error;
    }
  },

  createSalon: async (salonData) => {
    const query = `
      INSERT INTO salones (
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
        lng
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING 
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
    `;

    const {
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
      lng
    } = salonData;

    try {
      const result = await pool.query(query, [
        usuario_id,
        nombre,
        provincia,
        departamento,
        localidad,
        direccion || null,
        descripcion || null,
        parseInt(capacidad),
        parseFloat(precio_base),
        lat || null,
        lng || null
      ]);
      
      return result.rows[0];
    } catch (error) {
      console.error('Error en createSalon:', error);
      throw error;
    }
  },

  updateSalon: async (salonId, salonData) => {
    // Construir la query dinámicamente solo con los campos que vienen en salonData
    const campos = [];
    const valores = [];
    let paramCount = 1;

    const camposPermitidos = [
      'nombre', 'provincia', 'departamento', 'localidad', 
      'direccion', 'descripcion', 'capacidad', 'precio_base', 'lat', 'lng'
    ];

    camposPermitidos.forEach(campo => {
      if (salonData[campo] !== undefined) {
        campos.push(`${campo} = $${paramCount}`);
        
        // Convertir tipos según el campo
        if (campo === 'capacidad') {
          valores.push(parseInt(salonData[campo]));
        } else if (campo === 'precio_base') {
          valores.push(parseFloat(salonData[campo]));
        } else {
          valores.push(salonData[campo]);
        }
        
        paramCount++;
      }
    });

    // Agregar updated_at
    campos.push(`updated_at = NOW()`);

    if (campos.length === 1) { // Solo updated_at
      throw new Error('No hay campos para actualizar');
    }

    const query = `
      UPDATE salones 
      SET ${campos.join(', ')}
      WHERE id = $${paramCount}
      RETURNING 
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
    `;

    valores.push(salonId);

    try {
      const result = await pool.query(query, valores);
      
      if (result.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }
      
      return result.rows[0];
    } catch (error) {
      console.error('Error en updateSalon:', error);
      throw error;
    }
  },

  deleteSalon: async (salonId) => {
    const query = `DELETE FROM salones WHERE id = $1`;
    
    try {
      const result = await pool.query(query, [salonId]);
      
      if (result.rowCount === 0) {
        throw new Error('Salón no encontrado');
      }
      
      return true;
    } catch (error) {
      console.error('Error en deleteSalon:', error);
      throw error;
    }
  }
};