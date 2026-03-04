import { pool } from '../db.js';

import { enviarEmailNuevaSolicitud } from './email.service.js';

// Función para notificar a administradores
async function notificarAdministradoresNuevaSolicitud(salon) {
  try {

    const result = await pool.query(
      'SELECT email, nombre FROM usuarios WHERE rol_id = 1 AND estado = $1',
      ['activo']
    );

    if (result.rows.length === 0) {
      console.log('⚠️ No hay administradores activos para notificar');
      return;
    }

    const emailsAdmins = result.rows.map(admin => admin.email);


    const propietarioResult = await pool.query(
      'SELECT nombre, apellido FROM usuarios WHERE usuario_id = $1',
      [salon.usuario_id]
    );

    const propietario = propietarioResult.rows[0];
    const nombrePropietario = propietario
      ? `${propietario.nombre} ${propietario.apellido || ''}`.trim()
      : 'Desconocido';

    await enviarEmailNuevaSolicitud({
      emailsAdmins,
      nombreSalon: salon.nombre,
      nombrePropietario,
      salonId: salon.id
    });

    console.log(`✅ Notificación enviada a ${emailsAdmins.length} administradores`);
  } catch (error) {
    console.error('❌ Error al notificar administradores:', error);

  }
}

export const salonesService = {
  getUbicacionesActivas: async () => {
    const query = `
      SELECT DISTINCT departamento, localidad
      FROM salones
      WHERE estado_aprobacion = 'aprobado' 
        AND departamento IS NOT NULL
        AND localidad IS NOT NULL
      ORDER BY departamento, localidad
    `;

    try {
      const result = await pool.query(query);

      // Agrupar localidades por departamento
      const agrupado = result.rows.reduce((acc, row) => {
        if (!acc[row.departamento]) {
          acc[row.departamento] = [];
        }
        if (!acc[row.departamento].includes(row.localidad)) {
          acc[row.departamento].push(row.localidad);
        }
        return acc;
      }, {});

      // Formato para el frontend
      return Object.keys(agrupado).map(depto => ({
        departamento: depto,
        localidades: agrupado[depto]
      }));
    } catch (error) {
      console.error('Error en getUbicacionesActivas:', error);
      throw error;
    }
  },

  getSalonesConFiltros: async (filtros) => {
    let query = `
      SELECT 
        s.id,
        s.usuario_id,
        s.nombre,
        s.provincia,
        s.departamento,
        s.localidad,
        s.direccion,
        s.descripcion,
        s.capacidad,
        COALESCE((SELECT MIN(precio) FROM turnos_salon WHERE salon_id = s.id AND activo = true), 0) as precio_base,
        s.modo_reserva,
        s.descuento_porcentaje,
        s.descuento_motivo,
        s.descuento_activo,
        s.lat,
        s.lng,
        s.created_at,
        s.updated_at,
        sf.url as foto_principal_url,
        COALESCE(AVG(r.puntuacion), 0) as calificacion_promedio,
        COUNT(DISTINCT r.id) as total_resenas,
        array_agg(DISTINCT serv.nombre) FILTER (WHERE serv.nombre IS NOT NULL) as servicios_nombres,
        EXISTS (
          SELECT 1 FROM turno_descuentos td
          WHERE td.salon_id = s.id AND td.activo = true
          AND EXISTS (SELECT 1 FROM unnest(td.fechas) f WHERE f >= CURRENT_DATE)
        ) as tiene_descuentos
      FROM salones s
      LEFT JOIN salon_fotos sf ON s.id = sf.salon_id AND sf.es_principal = true
      LEFT JOIN resenas r ON s.id = r.salon_id
      LEFT JOIN salon_servicios ss ON s.id = ss.salon_id
      LEFT JOIN servicios serv ON ss.servicio_id = serv.id
      WHERE s.estado_aprobacion = 'aprobado'
    `;

    const params = [];
    let paramCount = 1;

    // Filtro por provincia
    if (filtros.provincia) {
      query += ` AND s.provincia ILIKE $${paramCount}`;
      params.push(`%${filtros.provincia}%`);
      paramCount++;
    }

    // Filtro por departamento
    if (filtros.departamento) {
      query += ` AND s.departamento ILIKE $${paramCount}`;
      params.push(`%${filtros.departamento}%`);
      paramCount++;
    }

    // Filtro por localidad
    if (filtros.localidad) {
      query += ` AND s.localidad ILIKE $${paramCount}`;
      params.push(`%${filtros.localidad}%`);
      paramCount++;
    }

    // Filtro por capacidad mínima
    if (filtros.capacidadMin) {
      query += ` AND s.capacidad >= $${paramCount}`;
      params.push(filtros.capacidadMin);
      paramCount++;
    }

    // Filtro por capacidad máxima
    if (filtros.capacidadMax) {
      query += ` AND s.capacidad <= $${paramCount}`;
      params.push(filtros.capacidadMax);
      paramCount++;
    }

    // Filtro por precio máximo
    if (filtros.precioMax) {
      query += ` AND COALESCE((SELECT MIN(precio) FROM turnos_salon WHERE salon_id = s.id AND activo = true), 0) <= $${paramCount}`;
      params.push(filtros.precioMax);
      paramCount++;
    }

    // Agrupar antes de aplicar filtros de servicios
    query += ` GROUP BY s.id, sf.url`;

    // 🔹 FILTRO POR SERVICIOS (después del GROUP BY)
    if (filtros.servicios && filtros.servicios.length > 0) {
      query += ` HAVING `;
      const serviciosConditions = filtros.servicios.map((_, idx) => {
        const condition = `$${paramCount + idx} = ANY(array_agg(DISTINCT serv.nombre))`;
        return condition;
      });
      query += serviciosConditions.join(' AND ');
      params.push(...filtros.servicios);
      paramCount += filtros.servicios.length;
    }

    // 🔹 ORDENAMIENTO
    if (filtros.ordenar) {
      switch (filtros.ordenar) {
        case 'precio_asc':
          query += ` ORDER BY precio_base ASC`;
          break;
        case 'precio_desc':
          query += ` ORDER BY precio_base DESC`;
          break;
        case 'valoracion':
          query += ` ORDER BY calificacion_promedio DESC`;
          break;
        case 'capacidad':
          query += ` ORDER BY s.capacidad DESC`;
          break;
        case 'recientes':
          query += ` ORDER BY s.created_at DESC`;
          break;
        default:
          query += ` ORDER BY s.created_at DESC`;
      }
    } else {
      query += ` ORDER BY s.created_at DESC`;
    }

    try {
      console.log('🔍 Query:', query);
      console.log('📊 Params:', params);

      const result = await pool.query(query, params);

      const salonesConFotos = result.rows.map(salon => ({
        ...salon,
        calificacion_promedio: parseFloat(salon.calificacion_promedio || 0),
        total_resenas: parseInt(salon.total_resenas || 0),
        servicios: salon.servicios_nombres || [],
        fotos: salon.foto_principal_url ? [{
          url: salon.foto_principal_url,
          es_principal: true
        }] : []
      }));

      salonesConFotos.forEach(salon => {
        delete salon.foto_principal_url;
        delete salon.servicios_nombres;
      });

      // 🔹 FILTRO POR DISPONIBILIDAD EN FECHA (si se proporciona)
      if (filtros.fecha) {
        const salonesDisponibles = await Promise.all(
          salonesConFotos.map(async (salon) => {
            const disponibilidad = await verificarDisponibilidadFecha(salon.id, filtros.fecha);
            return disponibilidad ? salon : null;
          })
        );

        return salonesDisponibles.filter(s => s !== null);
      }

      return salonesConFotos;
    } catch (error) {
      console.error('Error en getSalonesConFiltros:', error);
      throw error;
    }
  },


  getSalonesByBounds: async (bounds) => {
    const { minLat, maxLat, minLng, maxLng } = bounds;

    const query = `
      SELECT 
        s.id,
        s.usuario_id,
        s.nombre,
        s.provincia,
        s.departamento,
        s.localidad,
        s.direccion,
        s.descripcion,
        s.capacidad,
        COALESCE((SELECT MIN(precio) FROM turnos_salon WHERE salon_id = s.id AND activo = true), 0) as precio_base,
        s.descuento_porcentaje,
        s.descuento_motivo,
        s.descuento_activo,
        s.lat,
        s.lng,
        s.created_at,
        s.updated_at,
        sf.url as foto_principal_url,
        COALESCE(AVG(r.puntuacion), 0) as calificacion_promedio,
        COUNT(DISTINCT r.id) as total_resenas,
        EXISTS (
          SELECT 1 FROM turno_descuentos td
          WHERE td.salon_id = s.id AND td.activo = true
          AND EXISTS (SELECT 1 FROM unnest(td.fechas) f WHERE f >= CURRENT_DATE)
        ) as tiene_descuentos
      FROM salones s
      LEFT JOIN salon_fotos sf ON s.id = sf.salon_id AND sf.es_principal = true
      LEFT JOIN resenas r ON s.id = r.salon_id
      WHERE s.estado_aprobacion = 'aprobado'
      GROUP BY s.id, sf.url
      ORDER BY s.created_at DESC
    `;

    try {
      const result = await pool.query(query);

      const salonesEnBounds = result.rows.filter(salon => {
        if (!salon.lat || !salon.lng || salon.lat === '' || salon.lng === '') {
          return false;
        }

        const lat = parseFloat(salon.lat);
        const lng = parseFloat(salon.lng);

        if (isNaN(lat) || isNaN(lng)) {
          return false;
        }

        return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
      });

      const salonesConFotos = salonesEnBounds.map(salon => ({
        ...salon,
        calificacion_promedio: parseFloat(salon.calificacion_promedio || 0),
        total_resenas: parseInt(salon.total_resenas || 0),
        fotos: salon.foto_principal_url ? [{
          url: salon.foto_principal_url,
          es_principal: true
        }] : []
      }));

      salonesConFotos.forEach(salon => delete salon.foto_principal_url);

      return salonesConFotos;
    } catch (error) {
      console.error('Error en getSalonesByBounds:', error);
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
        COALESCE((SELECT MIN(precio) FROM turnos_salon WHERE salon_id = salones.id AND activo = true), 0) as precio_base,
        descuento_porcentaje,
        descuento_motivo,
        descuento_activo,
        modo_reserva,
        lat,
        lng,
        tiene_estacionamiento,
        politica_cancelacion,
        normas_salon,
        created_at,
        updated_at
      FROM salones 
      WHERE id = $1
    `;

    try {
      const result = await pool.query(query, [id]);
      const salon = result.rows[0];

      if (!salon) return null;

      // Obtener etiquetas
      const etiquetasQuery = `
        SELECT e.etiqueta_id, e.nombre
        FROM etiquetas e
        INNER JOIN salon_etiquetas se ON e.etiqueta_id = se.etiqueta_id
        WHERE se.salon_id = $1
      `;
      const etiquetasResult = await pool.query(etiquetasQuery, [id]);
      salon.etiquetas = etiquetasResult.rows;

      // Obtener fotos
      const fotosQuery = `
        SELECT id, url, es_principal, orden
        FROM salon_fotos
        WHERE salon_id = $1
        ORDER BY es_principal DESC, orden ASC
      `;
      const fotosResult = await pool.query(fotosQuery, [id]);
      salon.fotos = fotosResult.rows;

      // Obtener servicios
      const serviciosQuery = `
        SELECT 
          s.id,
          s.nombre,
          s.descripcion,
          s.icono,
          ss.es_incluido,
          ss.precio_adicional
        FROM servicios s
        INNER JOIN salon_servicios ss ON s.id = ss.servicio_id
        WHERE ss.salon_id = $1
        ORDER BY ss.es_incluido DESC, s.nombre
      `;
      const serviciosResult = await pool.query(serviciosQuery, [id]);

      salon.servicios = {
        incluidos: serviciosResult.rows.filter(s => s.es_incluido),
        adicionales: serviciosResult.rows.filter(s => !s.es_incluido)
      };

      return salon;
    } catch (error) {
      console.error('Error en getSalonById:', error);
      throw error;
    }
  },

  getSalonesByPropietario: async (usuarioId) => {
    const query = `
      SELECT 
        s.id,
        s.usuario_id,
        s.nombre,
        s.provincia,
        s.departamento,
        s.localidad,
        s.direccion,
        s.descripcion,
        s.capacidad,
        COALESCE((SELECT MIN(precio) FROM turnos_salon WHERE salon_id = s.id AND activo = true), 0) as precio_base,
        s.descuento_porcentaje,
        s.descuento_motivo,
        s.descuento_activo,
        s.lat,
        s.lng,
        s.estado_aprobacion,
        s.motivo_rechazo,
        s.cambios_requeridos,
        s.fecha_solicitud,
        s.fecha_aprobacion,
        s.created_at,
        s.updated_at,
        sf.url as foto_principal_url,
        COUNT(DISTINCT r.id) as total_reservas,
        COALESCE(AVG(res.puntuacion), 0) as calificacion_promedio,
        COUNT(DISTINCT res.id) as total_resenas
      FROM salones s
      LEFT JOIN salon_fotos sf ON s.id = sf.salon_id AND sf.es_principal = true
      LEFT JOIN reservas r ON s.id = r.salon_id
      LEFT JOIN resenas res ON s.id = res.salon_id
      WHERE s.usuario_id = $1
      GROUP BY s.id, sf.url
      ORDER BY s.fecha_solicitud DESC
    `;

    try {
      const result = await pool.query(query, [usuarioId]);

      const salonesConFotos = result.rows.map(salon => ({
        ...salon,
        total_reservas: parseInt(salon.total_reservas || 0),
        calificacion_promedio: parseFloat(salon.calificacion_promedio || 0),
        total_resenas: parseInt(salon.total_resenas || 0),
        fotos: salon.foto_principal_url ? [{
          url: salon.foto_principal_url,
          es_principal: true
        }] : []
      }));

      salonesConFotos.forEach(salon => delete salon.foto_principal_url);

      return salonesConFotos;
    } catch (error) {
      console.error('Error en getSalonesByPropietario:', error);
      throw error;
    }
  },

  createSalon: async (salonData) => {
    const client = await pool.connect();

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
      modo_reserva,
      lat,
      lng,
      tiene_estacionamiento,
      politica_cancelacion,
      normas_salon
    } = salonData;

    try {
      await client.query('BEGIN');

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
          modo_reserva,
          lat,
          lng,
          tiene_estacionamiento,
          politica_cancelacion,
          normas_salon,
          estado_aprobacion,
          fecha_solicitud
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'pendiente', CURRENT_TIMESTAMP)
        RETURNING *
      `;

      const result = await client.query(query, [
        usuario_id,
        nombre,
        provincia,
        departamento,
        localidad,
        direccion || null,
        descripcion || null,
        parseInt(capacidad),
        0, // precio_base ahora es dinámico, ignoramos el valor del cliente
        modo_reserva || 'automatico',
        lat || null,
        lng || null,
        tiene_estacionamiento || false,
        politica_cancelacion || null,
        normas_salon || null
      ]);

      const salon = result.rows[0];

      await client.query('COMMIT');

      notificarAdministradoresNuevaSolicitud(salon).catch(err =>
        console.error('Error al notificar admins:', err)
      );

      return salon;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en createSalon:', error);
      throw error;
    } finally {
      client.release();
    }
  },

  updateSalon: async (salonId, salonData) => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Primero, obtener el estado actual del salón
      const estadoQuery = 'SELECT estado_aprobacion FROM salones WHERE id = $1';
      const estadoResult = await client.query(estadoQuery, [salonId]);

      if (estadoResult.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      const estadoActual = estadoResult.rows[0].estado_aprobacion;

      const campos = [];
      const valores = [];
      let paramCount = 1;

      const camposPermitidos = [
        'nombre', 'provincia', 'departamento', 'localidad',
        'direccion', 'descripcion', 'capacidad', 'modo_reserva', 'lat', 'lng',
        'tiene_estacionamiento', 'politica_cancelacion', 'normas_salon'
      ];

      camposPermitidos.forEach(campo => {
        if (salonData[campo] !== undefined) {
          campos.push(`${campo} = $${paramCount}`);

          if (campo === 'capacidad') {
            valores.push(parseInt(salonData[campo]));
          } else if (campo === 'tiene_estacionamiento') {
            valores.push(Boolean(salonData[campo]));
          } else {
            valores.push(salonData[campo]);
          }

          paramCount++;
        }
      });

      // Si el salón estaba rechazado o requería cambios, volver a 'pendiente'
      if (estadoActual === 'rechazado' || estadoActual === 'requiere_cambios') {
        campos.push(`estado_aprobacion = 'pendiente'`);
        campos.push(`fecha_solicitud = CURRENT_TIMESTAMP`);
        campos.push(`motivo_rechazo = NULL`);
        campos.push(`cambios_requeridos = NULL`);
        console.log(`♻️ Salón ${salonId} vuelve a estado 'pendiente' para re-aprobación`);
      }

      campos.push(`updated_at = NOW()`);

      if (campos.length === 1) {
        throw new Error('No hay campos para actualizar');
      }

      const query = `
        UPDATE salones 
        SET ${campos.join(', ')}
        WHERE id = $${paramCount}
        RETURNING *
      `;

      valores.push(salonId);

      const result = await client.query(query, valores);

      if (result.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      const salonActualizado = result.rows[0];

      await client.query('COMMIT');

      // Si el salón volvió a pendiente, notificar a administradores
      if ((estadoActual === 'rechazado' || estadoActual === 'requiere_cambios') &&
        salonActualizado.estado_aprobacion === 'pendiente') {
        notificarAdministradoresNuevaSolicitud(salonActualizado).catch(err =>
          console.error('Error al notificar admins:', err)
        );
      }

      return salonActualizado;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en updateSalon:', error);
      throw error;
    } finally {
      client.release();
    }
  },

  deleteSalon: async (salonId) => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      await client.query('DELETE FROM salon_etiquetas WHERE salon_id = $1', [salonId]);
      await client.query('DELETE FROM salon_fotos WHERE salon_id = $1', [salonId]);

      const result = await client.query('DELETE FROM salones WHERE id = $1', [salonId]);

      if (result.rowCount === 0) {
        throw new Error('Salón no encontrado');
      }

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en deleteSalon:', error);
      throw error;
    } finally {
      client.release();
    }
  },

  getAllEtiquetas: async () => {
    const query = 'SELECT etiqueta_id, nombre FROM etiquetas ORDER BY nombre';
    try {
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      console.error('Error en getAllEtiquetas:', error);
      throw error;
    }
  },

  updateSalonEtiquetas: async (salonId, etiquetaIds) => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      await client.query('DELETE FROM salon_etiquetas WHERE salon_id = $1', [salonId]);

      if (etiquetaIds && etiquetaIds.length > 0) {
        const values = etiquetaIds.map(etiquetaId => `(${salonId}, ${etiquetaId})`).join(',');
        await client.query(`INSERT INTO salon_etiquetas (salon_id, etiqueta_id) VALUES ${values}`);
      }

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en updateSalonEtiquetas:', error);
      throw error;
    } finally {
      client.release();
    }
  },

  addFotoToSalon: async (salonId, url, esPrincipal = false, orden = 0) => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      if (esPrincipal) {
        await client.query(
          'UPDATE salon_fotos SET es_principal = FALSE WHERE salon_id = $1',
          [salonId]
        );
      }

      const query = `
        INSERT INTO salon_fotos (salon_id, url, es_principal, orden)
        VALUES ($1, $2, $3, $4)
        RETURNING id, url, es_principal, orden
      `;

      const result = await client.query(query, [salonId, url, esPrincipal, orden]);

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en addFotoToSalon:', error);
      throw error;
    } finally {
      client.release();
    }
  },

  deleteFotoFromSalon: async (fotoId) => {
    const query = 'DELETE FROM salon_fotos WHERE id = $1';
    try {
      const result = await pool.query(query, [fotoId]);
      return result.rowCount > 0;
    } catch (error) {
      console.error('Error en deleteFotoFromSalon:', error);
      throw error;
    }
  },

  updateFotoPrincipal: async (salonId, fotoId) => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      await client.query(
        'UPDATE salon_fotos SET es_principal = FALSE WHERE salon_id = $1',
        [salonId]
      );

      await client.query(
        'UPDATE salon_fotos SET es_principal = TRUE WHERE id = $1 AND salon_id = $2',
        [fotoId, salonId]
      );

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error en updateFotoPrincipal:', error);
      throw error;
    } finally {
      client.release();
    }
  },

  updateEstadoAprobacion: async (salonId, estado, datosAdicionales = {}) => {
    const { motivo_rechazo, cambios_requeridos } = datosAdicionales;

    const query = `
      UPDATE salones 
      SET 
        estado_aprobacion = $1,
        motivo_rechazo = $2,
        cambios_requeridos = $3,
        fecha_aprobacion = CASE WHEN $1 = 'aprobado' THEN CURRENT_TIMESTAMP ELSE NULL END,
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
    `;

    try {
      const result = await pool.query(query, [
        estado,
        motivo_rechazo || null,
        cambios_requeridos || null,
        salonId
      ]);

      if (result.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error en updateEstadoAprobacion:', error);
      throw error;
    }
  },

  updateDescuento: async (salonId, descuentoData) => {
    const { descuento_porcentaje, descuento_motivo, descuento_activo } = descuentoData;

    const query = `
      UPDATE salones 
      SET 
        descuento_porcentaje = $1,
        descuento_motivo = $2,
        descuento_activo = $3,
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
    `;

    try {
      const result = await pool.query(query, [
        descuento_activo ? parseInt(descuento_porcentaje) : 0,
        descuento_activo ? (descuento_motivo || null) : null,
        Boolean(descuento_activo),
        salonId
      ]);

      if (result.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error en updateDescuento:', error);
      throw error;
    }
  },

  registrarVisita: async (salonId, ipAddress = null, userAgent = null) => {
    try {
      // Verificar si ya existe una visita reciente (última hora) de la misma IP
      const checkQuery = `
        SELECT 1 FROM salon_visitas 
        WHERE salon_id = $1 
        AND ip_address = $2 
        AND created_at > NOW() - INTERVAL '1 hour'
        LIMIT 1
      `;

      const checkResult = await pool.query(checkQuery, [salonId, ipAddress]);

      if (checkResult.rowCount > 0) {
        // Ya existe una visita reciente, no registramos nueva
        return;
      }

      await pool.query(
        'INSERT INTO salon_visitas (salon_id, ip_address, user_agent) VALUES ($1, $2, $3)',
        [salonId, ipAddress, userAgent]
      );
    } catch (error) {
      console.error('Error registrando visita:', error);
      // No lanzamos error para no interrumpir el flujo principal
    }
  }
};

// Función auxiliar para verificar disponibilidad en una fecha
async function verificarDisponibilidadFecha(salonId, fecha) {
  try {
    const query = `
      SELECT COUNT(*) as reservas
      FROM reservas
      WHERE salon_id = $1 
      AND fecha_evento = $2
      AND estado IN ('confirmada', 'pendiente')
    `;

    const result = await pool.query(query, [salonId, fecha]);
    return result.rows[0].reservas === '0';
  } catch (error) {
    console.error('Error verificando disponibilidad:', error);
    return true; // En caso de error, asumimos que está disponible
  }
}