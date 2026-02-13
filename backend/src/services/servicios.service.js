import { pool } from '../db.js';


export const serviciosService = {
  // Obtener todos los servicios disponibles (globales)
  getAllServicios: async () => {
    const query = `
      SELECT id, nombre, descripcion, icono, tipo, precio_base, activo
      FROM servicios
      WHERE activo = true AND salon_id IS NULL
      ORDER BY tipo, nombre
    `;


    try {
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      console.error('Error en getAllServicios:', error);
      throw error;
    }
  },

  // Obtener servicios de un salón específico
  getServiciosBySalon: async (salonId) => {
    // ... existing implementation details if needed to be preserved or just rely on existing ...
    // Note: The prompt asks to modify updateSalonServicios mostly.

    // But since I'm replacing the whole block or large chunk, I should be careful.
    // The previous getServiciosBySalon block logic is fine, but I'll paste it here to be safe if I'm replacing the whole file content or a large chunk.
    // Wait, the tool is replace_file_content with line ranges.
    // I shall target the whole file content for safety/cleanliness or just specific blocks.
    // I will replace the whole file content because I am touching getAllServicios too.

    const query = `
      SELECT 
        s.id,
        s.nombre,
        s.descripcion,
        s.icono,
        s.tipo,
        ss.es_incluido,
        ss.precio_adicional,
        CASE 
          WHEN ss.es_incluido THEN 0
          ELSE COALESCE(ss.precio_adicional, s.precio_base)
        END as precio_final
      FROM servicios s
      INNER JOIN salon_servicios ss ON s.id = ss.servicio_id
      WHERE ss.salon_id = $1 AND s.activo = true
      ORDER BY ss.es_incluido DESC, s.nombre
    `;

    try {
      const result = await pool.query(query, [salonId]);

      const servicios = {
        incluidos: result.rows.filter(s => s.es_incluido),
        adicionales: result.rows.filter(s => !s.es_incluido)
      };

      return servicios;
    } catch (error) {
      console.error('Error en getServiciosBySalon:', error);
      throw error;
    }
  },

  // Actualizar servicios de un salón
  updateSalonServicios: async (salonId, servicios) => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Eliminar vinculaciones existentes
      await client.query('DELETE FROM salon_servicios WHERE salon_id = $1', [salonId]);

      if (servicios && servicios.length > 0) {
        for (const servicio of servicios) {
          let servicioId = servicio.servicio_id;

          // Si es un servicio personalizado nuevo (sin ID pero con nombre)
          if (!servicioId && servicio.nombre) {
            // Verificar si ya existe para este salón (para evitar duplicados)
            const checkQuery = 'SELECT id FROM servicios WHERE salon_id = $1 AND nombre = $2';
            const checkRes = await client.query(checkQuery, [salonId, servicio.nombre]);

            if (checkRes.rows.length > 0) {
              servicioId = checkRes.rows[0].id;
            } else {
              // Crear nuevo servicio personalizado
              const insertQuery = `
                INSERT INTO servicios (nombre, salon_id, es_personalizado, icono, activo)
                VALUES ($1, $2, true, 'FaCheckCircle', true)
                RETURNING id
              `;
              const insertRes = await client.query(insertQuery, [servicio.nombre, salonId]);
              servicioId = insertRes.rows[0].id;
            }
          }

          if (servicioId) {
            const query = `
              INSERT INTO salon_servicios (salon_id, servicio_id, es_incluido, precio_adicional)
              VALUES ($1, $2, $3, $4)
            `;
            await client.query(query, [
              salonId,
              servicioId,
              servicio.es_incluido,
              servicio.precio_adicional || 0
            ]);
          }
        }
      }

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en updateSalonServicios:', error);
      throw error;
    } finally {
      client.release();
    }
  }
};