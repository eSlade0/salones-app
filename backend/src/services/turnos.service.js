import { pool } from '../db.js';

export const turnosService = {
  // Obtener todos los turnos de un salón
  getTurnosBySalon: async (salonId) => {
    const query = `
      SELECT 
        id,
        salon_id,
        nombre,
        hora_inicio,
        hora_fin,
        precio,
        precio_extension,
        es_extendible,
        horas_extension_max,
        activo,
        dias_semana,
        created_at,
        updated_at
      FROM turnos_salon
      WHERE salon_id = $1 AND activo = true
      ORDER BY hora_inicio ASC
    `;

    try {
      const result = await pool.query(query, [salonId]);
      return result.rows;
    } catch (error) {
      console.error('Error en getTurnosBySalon:', error);
      throw error;
    }
  },

  // Obtener un turno específico
  getTurnoById: async (turnoId) => {
    const query = `
      SELECT 
        id,
        salon_id,
        nombre,
        hora_inicio,
        hora_fin,
        precio,
        precio_extension,
        es_extendible,
        horas_extension_max,
        activo,
        dias_semana,
        created_at,
        updated_at
      FROM turnos_salon
      WHERE id = $1
    `;

    try {
      const result = await pool.query(query, [turnoId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error en getTurnoById:', error);
      throw error;
    }
  },

  // Crear un nuevo turno
  createTurno: async (turnoData) => {
    const query = `
      INSERT INTO turnos_salon (
        salon_id,
        nombre,
        hora_inicio,
        hora_fin,
        precio,
        precio_extension,
        es_extendible,
        horas_extension_max,
        dias_semana,
        activo
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING 
        id,
        salon_id,
        nombre,
        hora_inicio,
        hora_fin,
        precio,
        precio_extension,
        es_extendible,
        horas_extension_max,
        activo,
        dias_semana,
        created_at,
        updated_at
    `;

    const {
      salon_id,
      nombre,
      hora_inicio,
      hora_fin,
      precio,
      precio_extension,
      es_extendible,
      horas_extension_max,
      dias_semana
    } = turnoData;

    try {
      const result = await pool.query(query, [
        salon_id,
        nombre,
        hora_inicio,
        hora_fin,
        parseFloat(precio),
        precio_extension ? parseFloat(precio_extension) : null,
        es_extendible || false,
        horas_extension_max || 0,
        JSON.stringify(dias_semana || [0, 1, 2, 3, 4, 5, 6]), // Todos los días por defecto
        true
      ]);

      return result.rows[0];
    } catch (error) {
      console.error('Error en createTurno:', error);
      throw error;
    }
  },

  // Actualizar un turno existente
  updateTurno: async (turnoId, turnoData) => {
    const campos = [];
    const valores = [];
    let paramCount = 1;

    const camposPermitidos = [
      'nombre', 'hora_inicio', 'hora_fin', 'precio',
      'precio_extension', 'es_extendible', 'horas_extension_max',
      'dias_semana', 'activo'
    ];

    camposPermitidos.forEach(campo => {
      if (turnoData[campo] !== undefined) {
        campos.push(`${campo} = $${paramCount}`);

        if (campo === 'precio' || campo === 'precio_extension') {
          valores.push(turnoData[campo] ? parseFloat(turnoData[campo]) : null);
        } else if (campo === 'dias_semana') {
          valores.push(JSON.stringify(turnoData[campo]));
        } else {
          valores.push(turnoData[campo]);
        }

        paramCount++;
      }
    });

    campos.push(`updated_at = NOW()`);

    if (campos.length === 1) {
      throw new Error('No hay campos para actualizar');
    }

    const query = `
      UPDATE turnos_salon 
      SET ${campos.join(', ')}
      WHERE id = $${paramCount}
      RETURNING 
        id,
        salon_id,
        nombre,
        hora_inicio,
        hora_fin,
        precio,
        precio_extension,
        es_extendible,
        horas_extension_max,
        activo,
        dias_semana,
        created_at,
        updated_at
    `;

    valores.push(turnoId);

    try {
      const result = await pool.query(query, valores);

      if (result.rows.length === 0) {
        throw new Error('Turno no encontrado');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error en updateTurno:', error);
      throw error;
    }
  },

  // Eliminar (desactivar) un turno
  deleteTurno: async (turnoId) => {
    const query = `
      UPDATE turnos_salon 
      SET activo = false, updated_at = NOW()
      WHERE id = $1
      RETURNING id
    `;

    try {
      const result = await pool.query(query, [turnoId]);

      if (result.rows.length === 0) {
        throw new Error('Turno no encontrado');
      }

      return true;
    } catch (error) {
      console.error('Error en deleteTurno:', error);
      throw error;
    }
  },

  // Verificar disponibilidad de un turno en una fecha específica
  verificarDisponibilidadTurno: async (turnoId, fecha, horasExtension = 0) => {
    const turno = await turnosService.getTurnoById(turnoId);

    if (!turno) {
      throw new Error('Turno no encontrado');
    }

    // Calcular hora de fin considerando la extensión
    const horaFinConExtension = turno.hora_fin;
    if (horasExtension > 0) {
      const [horas, minutos] = turno.hora_fin.split(':');
      const fecha = new Date(2000, 0, 1, parseInt(horas), parseInt(minutos));
      fecha.setHours(fecha.getHours() + horasExtension);
      const horaFinConExtension = `${fecha.getHours().toString().padStart(2, '0')}:${fecha.getMinutes().toString().padStart(2, '0')}`;
    }

    // Verificar si hay reservas que se solapen
    const query = `
      SELECT id FROM reservas 
      WHERE turno_id = $1 
        AND fecha_evento = $2 
        AND estado IN ('confirmada', 'pendiente')
    `;

    try {
      const result = await pool.query(query, [turnoId, fecha]);
      return result.rows.length === 0;
    } catch (error) {
      console.error('Error en verificarDisponibilidadTurno:', error);
      throw error;
    }
  },

  // Obtener turnos disponibles para una fecha específica
  getTurnosDisponiblesPorFecha: async (salonId, fecha) => {
    const fechaObj = new Date(fecha);
    const diaSemana = fechaObj.getDay();

    console.log('🔍 getTurnosDisponiblesPorFecha:', { salonId, fecha, diaSemana });

    // Verificar si la fecha está bloqueada
    const fechaBloqueadaQuery = `
    SELECT id FROM salon_dias_bloqueados 
    WHERE salon_id = $1 AND fecha = $2
  `;

    const fechaBloqueadaResult = await pool.query(fechaBloqueadaQuery, [salonId, fecha]);

    if (fechaBloqueadaResult.rows.length > 0) {
      console.log('🚫 Fecha bloqueada, no hay turnos disponibles');
      return []; // Si la fecha está bloqueada, no hay turnos disponibles
    }

    // Primero intenta obtener todos los turnos del salón sin filtro de día
    const querySimple = `
    SELECT 
      t.id,
      t.salon_id,
      t.nombre,
      t.hora_inicio,
      t.hora_fin,
      t.precio,
      t.precio_extension,
      t.es_extendible,
      t.horas_extension_max,
      t.dias_semana,
      CASE 
        WHEN EXISTS (
          SELECT 1 FROM reservas r 
          WHERE r.turno_id = t.id 
            AND r.fecha_evento = $2 
            AND r.estado IN ('confirmada', 'pendiente')
        ) THEN false
        ELSE true
      END as disponible,
      d.porcentaje as descuento_porcentaje,
      d.motivo as descuento_motivo,
      CASE 
        WHEN d.id IS NOT NULL AND d.activo = true 
        THEN ROUND(t.precio - (t.precio * d.porcentaje / 100))
        ELSE NULL
      END as precio_con_descuento
    FROM turnos_salon t
    LEFT JOIN turno_descuentos d ON d.turno_id = t.id 
      AND d.activo = true 
      AND $2::date = ANY(d.fechas)
    WHERE t.salon_id = $1 
      AND t.activo = true
    ORDER BY t.hora_inicio ASC
  `;

    try {
      console.log('📋 Query params:', [salonId, fecha]);
      const result = await pool.query(querySimple, [salonId, fecha]);
      console.log('✅ Turnos encontrados (sin filtro día):', result.rows);

      // Filtrar en JavaScript por día de semana
      const turnosFiltrados = result.rows.filter(turno => {
        try {
          const dias = typeof turno.dias_semana === 'string'
            ? JSON.parse(turno.dias_semana)
            : turno.dias_semana;

          console.log('📅 Verificando turno:', turno.nombre, 'dias:', dias, 'buscando:', diaSemana);
          return Array.isArray(dias) && dias.includes(diaSemana);
        } catch (err) {
          console.error('Error parseando dias_semana:', err);
          return true; // Si hay error, incluir el turno
        }
      });

      console.log('✅ Turnos filtrados por día:', turnosFiltrados);
      return turnosFiltrados;
    } catch (error) {
      console.error('❌ Error en getTurnosDisponiblesPorFecha:', error);
      throw error;
    }
  }
};