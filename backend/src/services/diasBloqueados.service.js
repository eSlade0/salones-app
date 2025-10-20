import { pool } from '../db.js';

export const diasBloqueadosService = {
  // Crear un día bloqueado
  createDiaBloqueado: async (salonId, fecha, motivo = null, propietarioId) => {
    // Verificar que el salón pertenece al propietario
    const verificarQuery = `
      SELECT id FROM salones WHERE id = $1 AND usuario_id = $2
    `;
    
    const verificarResult = await pool.query(verificarQuery, [salonId, propietarioId]);
    
    if (verificarResult.rows.length === 0) {
      throw new Error('Salón no encontrado o no tienes permisos');
    }

    // Verificar que la fecha sea futura
    const fechaObj = new Date(fecha);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (fechaObj < hoy) {
      throw new Error('No se puede bloquear una fecha pasada');
    }

    const query = `
      INSERT INTO salon_dias_bloqueados (salon_id, fecha, motivo)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    try {
      const result = await pool.query(query, [salonId, fecha, motivo]);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') { // Unique constraint violation
        throw new Error('Esta fecha ya está bloqueada');
      }
      console.error('Error en createDiaBloqueado:', error);
      throw error;
    }
  },

  // Obtener días bloqueados de un salón
  getDiasBloqueadosBySalon: async (salonId, propietarioId) => {
    // Verificar que el salón pertenece al propietario
    const verificarQuery = `
      SELECT id FROM salones WHERE id = $1 AND usuario_id = $2
    `;
    
    const verificarResult = await pool.query(verificarQuery, [salonId, propietarioId]);
    
    if (verificarResult.rows.length === 0) {
      throw new Error('Salón no encontrado o no tienes permisos');
    }

    const query = `
      SELECT id, fecha, motivo, created_at
      FROM salon_dias_bloqueados
      WHERE salon_id = $1
      ORDER BY fecha ASC
    `;

    try {
      const result = await pool.query(query, [salonId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getDiasBloqueadosBySalon:', error);
      throw error;
    }
  },

  // Obtener días bloqueados de todos los salones del propietario
  getDiasBloqueadosByPropietario: async (propietarioId) => {
    const query = `
      SELECT 
        db.id,
        db.salon_id,
        db.fecha,
        db.motivo,
        db.created_at,
        s.nombre as salon_nombre
      FROM salon_dias_bloqueados db
      INNER JOIN salones s ON db.salon_id = s.id
      WHERE s.usuario_id = $1
      ORDER BY db.fecha ASC
    `;

    try {
      const result = await pool.query(query, [propietarioId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getDiasBloqueadosByPropietario:', error);
      throw error;
    }
  },

  // Eliminar un día bloqueado
  deleteDiaBloqueado: async (diaBloqueadoId, propietarioId) => {
    const query = `
      DELETE FROM salon_dias_bloqueados 
      WHERE id = $1 
        AND salon_id IN (
          SELECT id FROM salones WHERE usuario_id = $2
        )
      RETURNING *
    `;

    try {
      const result = await pool.query(query, [diaBloqueadoId, propietarioId]);
      
      if (result.rows.length === 0) {
        throw new Error('Día bloqueado no encontrado o no tienes permisos');
      }
      
      return result.rows[0];
    } catch (error) {
      console.error('Error en deleteDiaBloqueado:', error);
      throw error;
    }
  },

  // Verificar si una fecha está bloqueada para un salón
  isFechaBloqueada: async (salonId, fecha) => {
    const query = `
      SELECT id FROM salon_dias_bloqueados 
      WHERE salon_id = $1 AND fecha = $2
    `;

    try {
      const result = await pool.query(query, [salonId, fecha]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Error en isFechaBloqueada:', error);
      throw error;
    }
  },

  // Obtener fechas bloqueadas en un rango
  getFechasBloqueadasEnRango: async (salonId, fechaInicio, fechaFin) => {
    const query = `
      SELECT fecha
      FROM salon_dias_bloqueados
      WHERE salon_id = $1 
        AND fecha BETWEEN $2 AND $3
      ORDER BY fecha ASC
    `;

    try {
      const result = await pool.query(query, [salonId, fechaInicio, fechaFin]);
      return result.rows.map(row => row.fecha);
    } catch (error) {
      console.error('Error en getFechasBloqueadasEnRango:', error);
      throw error;
    }
  }
};
