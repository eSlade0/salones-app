import { pool } from '../db.js';

export const descuentosService = {
    // Obtener todos los descuentos de un salón (con info del turno)
    getDescuentosBySalon: async (salonId) => {
        const query = `
      SELECT 
        d.id,
        d.turno_id,
        d.salon_id,
        d.porcentaje,
        d.motivo,
        d.fechas,
        d.activo,
        d.created_at,
        d.updated_at,
        t.nombre as turno_nombre,
        t.hora_inicio as turno_hora_inicio,
        t.hora_fin as turno_hora_fin,
        t.precio as turno_precio
      FROM turno_descuentos d
      INNER JOIN turnos_salon t ON d.turno_id = t.id
      WHERE d.salon_id = $1
      ORDER BY d.created_at DESC
    `;

        try {
            const result = await pool.query(query, [salonId]);
            return result.rows;
        } catch (error) {
            console.error('Error en getDescuentosBySalon:', error);
            throw error;
        }
    },

    // Obtener descuentos activos con fechas futuras (para vistas públicas)
    getDescuentosActivosBySalon: async (salonId) => {
        const query = `
      SELECT 
        d.id,
        d.turno_id,
        d.porcentaje,
        d.motivo,
        d.fechas,
        t.nombre as turno_nombre,
        t.precio as turno_precio
      FROM turno_descuentos d
      INNER JOIN turnos_salon t ON d.turno_id = t.id
      WHERE d.salon_id = $1 
        AND d.activo = true
        AND EXISTS (
          SELECT 1 FROM unnest(d.fechas) f WHERE f >= CURRENT_DATE
        )
      ORDER BY d.created_at DESC
    `;

        try {
            const result = await pool.query(query, [salonId]);
            return result.rows;
        } catch (error) {
            console.error('Error en getDescuentosActivosBySalon:', error);
            throw error;
        }
    },

    // Buscar descuento para un turno en una fecha específica
    getDescuentoByTurnoYFecha: async (turnoId, fecha) => {
        const query = `
      SELECT 
        d.id,
        d.porcentaje,
        d.motivo
      FROM turno_descuentos d
      WHERE d.turno_id = $1 
        AND d.activo = true
        AND $2::date = ANY(d.fechas)
      LIMIT 1
    `;

        try {
            const result = await pool.query(query, [turnoId, fecha]);
            return result.rows[0] || null;
        } catch (error) {
            console.error('Error en getDescuentoByTurnoYFecha:', error);
            throw error;
        }
    },

    // Crear nuevo descuento
    createDescuento: async (data) => {
        const { turno_id, salon_id, porcentaje, motivo, fechas } = data;

        const query = `
      INSERT INTO turno_descuentos (turno_id, salon_id, porcentaje, motivo, fechas, activo)
      VALUES ($1, $2, $3, $4, $5::date[], true)
      RETURNING *
    `;

        try {
            const result = await pool.query(query, [
                turno_id,
                salon_id,
                parseInt(porcentaje),
                motivo || null,
                fechas
            ]);
            return result.rows[0];
        } catch (error) {
            console.error('Error en createDescuento:', error);
            throw error;
        }
    },

    // Actualizar descuento
    updateDescuento: async (id, data) => {
        const { porcentaje, motivo, fechas, activo } = data;

        const query = `
      UPDATE turno_descuentos 
      SET 
        porcentaje = COALESCE($1, porcentaje),
        motivo = $2,
        fechas = COALESCE($3::date[], fechas),
        activo = COALESCE($4, activo),
        updated_at = NOW()
      WHERE id = $5
      RETURNING *
    `;

        try {
            const result = await pool.query(query, [
                porcentaje ? parseInt(porcentaje) : null,
                motivo !== undefined ? motivo : null,
                fechas || null,
                activo !== undefined ? activo : null,
                id
            ]);

            if (result.rows.length === 0) {
                throw new Error('Descuento no encontrado');
            }

            return result.rows[0];
        } catch (error) {
            console.error('Error en updateDescuento:', error);
            throw error;
        }
    },

    // Eliminar descuento
    deleteDescuento: async (id) => {
        const query = 'DELETE FROM turno_descuentos WHERE id = $1 RETURNING id';

        try {
            const result = await pool.query(query, [id]);
            if (result.rows.length === 0) {
                throw new Error('Descuento no encontrado');
            }
            return true;
        } catch (error) {
            console.error('Error en deleteDescuento:', error);
            throw error;
        }
    }
};
