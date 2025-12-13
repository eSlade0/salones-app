import { pool } from '../db.js';

import { enviarEmailNuevaSolicitud } from './email.service.js';

// Función para notificar a administradores
async function notificarAdministradoresNuevaSolicitud(salon) {
  try {
    // Obtener emails de todos los administradores
    const result = await pool.query(
      'SELECT email, nombre FROM usuarios WHERE rol_id = 1 AND estado = $1',
      ['activo']
    );
    
    if (result.rows.length === 0) {
      console.log('⚠️ No hay administradores activos para notificar');
      return;
    }
    
    const emailsAdmins = result.rows.map(admin => admin.email);
    
    // Obtener nombre del propietario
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
    // No lanzar error para no bloquear la creación del salón
  }
}

export const salonesService = {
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
      s.precio_base,
      s.lat,
      s.lng,
      s.created_at,
      s.updated_at,
      sf.url as foto_principal_url,
      COALESCE(AVG(r.puntuacion), 0) as calificacion_promedio,
      COUNT(DISTINCT r.id) as total_resenas
    FROM salones s
    LEFT JOIN salon_fotos sf ON s.id = sf.salon_id AND sf.es_principal = true
    LEFT JOIN resenas r ON s.id = r.salon_id
    WHERE s.estado_aprobacion = 'aprobado'  -- 🔹 SOLO APROBADOS
    GROUP BY s.id, sf.url
  `;
    
    const params = [];
    let paramCount = 1;

    if (filtros.provincia) {
      query += ` AND s.provincia = $${paramCount}`;
      params.push(filtros.provincia);
      paramCount++;
    }

    if (filtros.departamento) {
      query += ` AND s.departamento = $${paramCount}`;
      params.push(filtros.departamento);
      paramCount++;
    }

    if (filtros.localidad) {
      query += ` AND s.localidad = $${paramCount}`;
      params.push(filtros.localidad);
      paramCount++;
    }

    if (filtros.capacidadMin) {
      query += ` AND s.capacidad >= $${paramCount}`;
      params.push(filtros.capacidadMin);
      paramCount++;
    }

    if (filtros.capacidadMax) {
      query += ` AND s.capacidad <= $${paramCount}`;
      params.push(filtros.capacidadMax);
      paramCount++;
    }

    if (filtros.precioMax) {
      query += ` AND s.precio_base <= $${paramCount}`;
      params.push(filtros.precioMax);
      paramCount++;
    }

    query += ` ORDER BY s.created_at DESC`;

    try {
      const result = await pool.query(query, params);
      
      const salonesConFotos = result.rows.map(salon => ({
        ...salon,
        fotos: salon.foto_principal_url ? [{ 
          url: salon.foto_principal_url, 
          es_principal: true 
        }] : []
      }));
      
      salonesConFotos.forEach(salon => delete salon.foto_principal_url);
      
      return salonesConFotos;
    } catch (error) {
      console.error('Error en getSalonesConFiltros:', error);
      throw error;
    }
  },

  // NUEVA FUNCIÓN: Obtener salones dentro de un área geográfica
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
      s.precio_base,
      s.lat,
      s.lng,
      s.created_at,
      s.updated_at,
      sf.url as foto_principal_url,
      COALESCE(AVG(r.puntuacion), 0) as calificacion_promedio,
      COUNT(DISTINCT r.id) as total_resenas
    FROM salones s
    LEFT JOIN salon_fotos sf ON s.id = sf.salon_id AND sf.es_principal = true
    LEFT JOIN resenas r ON s.id = r.salon_id
    WHERE s.estado_aprobacion = 'aprobado'  -- 🔹 SOLO APROBADOS
    GROUP BY s.id, sf.url
    ORDER BY s.created_at DESC
  `;

  try {
    console.log('=== getSalonesByBounds ===');
    console.log('Bounds recibidos:', { minLat, maxLat, minLng, maxLng });
    
    const result = await pool.query(query);
    console.log(`Total de salones: ${result.rows.length}`);
    
    // Filtrar en JavaScript para evitar problemas con tipos de datos
    const salonesEnBounds = result.rows.filter(salon => {
      if (!salon.lat || !salon.lng || salon.lat === '' || salon.lng === '') {
        return false;
      }
      
      const lat = parseFloat(salon.lat);
      const lng = parseFloat(salon.lng);
      
      if (isNaN(lat) || isNaN(lng)) {
        console.log(`⚠️ Salón "${salon.nombre}" tiene coordenadas inválidas:`, { lat: salon.lat, lng: salon.lng });
        return false;
      }
      
      const enBounds = lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
      
      if (enBounds) {
        console.log(`✅ Salón "${salon.nombre}" está en bounds:`, { lat, lng });
      }
      
      return enBounds;
    });
    
    console.log(`Salones filtrados en bounds: ${salonesEnBounds.length}`);
    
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
    console.error('❌ Error detallado en getSalonesByBounds:', error);
    console.error('Stack trace:', error.stack);
    console.error('Mensaje:', error.message);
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
      s.precio_base,
      s.lat,
      s.lng,
      s.estado_aprobacion,           -- 🔹 NUEVO
      s.motivo_rechazo,              -- 🔹 NUEVO
      s.cambios_requeridos,          -- 🔹 NUEVO
      s.fecha_solicitud,             -- 🔹 NUEVO
      s.fecha_aprobacion,            -- 🔹 NUEVO
      s.created_at,
      s.updated_at,
      sf.url as foto_principal_url,
      COUNT(DISTINCT r.id) as total_reservas
    FROM salones s
    LEFT JOIN salon_fotos sf ON s.id = sf.salon_id AND sf.es_principal = true
    LEFT JOIN reservas r ON s.id = r.salon_id
    WHERE s.usuario_id = $1
    GROUP BY s.id, sf.url
    ORDER BY s.fecha_solicitud DESC  -- 🔹 Ordenar por fecha solicitud
  `;
  
  try {
    const result = await pool.query(query, [usuarioId]);
    
    const salonesConFotos = result.rows.map(salon => ({
      ...salon,
      total_reservas: parseInt(salon.total_reservas || 0),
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
    lat,
    lng,
    tiene_estacionamiento,
    politica_cancelacion,
    normas_salon
  } = salonData;

  try {
    await client.query('BEGIN');
    
    // 🔹 CREAR SALÓN CON ESTADO PENDIENTE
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
        lng,
        tiene_estacionamiento,
        politica_cancelacion,
        normas_salon,
        estado_aprobacion,
        fecha_solicitud
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pendiente', CURRENT_TIMESTAMP)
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
      parseFloat(precio_base),
      lat || null,
      lng || null,
      tiene_estacionamiento || false,
      politica_cancelacion || null,
      normas_salon || null
    ]);
    
    const salon = result.rows[0];
    
    await client.query('COMMIT');
    
    // 🔹 NOTIFICAR A ADMINISTRADORES (no bloqueante)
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
    const campos = [];
    const valores = [];
    let paramCount = 1;

    const camposPermitidos = [
  'nombre', 'provincia', 'departamento', 'localidad', 
  'direccion', 'descripcion', 'capacidad', 'precio_base', 'lat', 'lng',
  'tiene_estacionamiento', 'politica_cancelacion', 'normas_salon'
];

    camposPermitidos.forEach(campo => {
  if (salonData[campo] !== undefined) {
    campos.push(`${campo} = $${paramCount}`);
    
    if (campo === 'capacidad') {
      valores.push(parseInt(salonData[campo]));
    } else if (campo === 'precio_base') {
      valores.push(parseFloat(salonData[campo]));
    } else if (campo === 'tiene_estacionamiento') {
      valores.push(Boolean(salonData[campo]));
    } else {
      valores.push(salonData[campo]);
    }
    
    paramCount++;
  }
});

    campos.push(`updated_at = NOW()`);

    if (campos.length === 1) {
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
}
};

