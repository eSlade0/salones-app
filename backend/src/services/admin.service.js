// src/services/admin.service.js
import { pool } from "../db.js";
import {
  enviarEmailAprobacionSalon,
  enviarEmailRechazoSalon,
  enviarEmailCambiosRequeridos
} from "./email.service.js";

export class AdminService {

  // Obtener todos los usuarios con filtros y paginación
  static async getUsuarios(filters = {}) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    let baseQuery = `
      FROM usuarios u
      LEFT JOIN reservas r ON u.usuario_id = r.usuario_id
      LEFT JOIN salones s ON u.usuario_id = s.usuario_id
      LEFT JOIN resenas res ON s.id = res.salon_id AND u.rol_id = 2
      LEFT JOIN propietarios p ON u.usuario_id = p.usuario_id AND u.rol_id = 2
      WHERE u.rol_id IN (1, 2, 3)
    `;

    const params = [];
    let paramCount = 1;

    if (filters.estado && filters.estado !== 'todos') {
      baseQuery += ` AND u.estado = $${paramCount++}`;
      params.push(filters.estado);
    } else {
      baseQuery += ` AND u.estado != 'inactivo'`;
    }

    if (filters.tipo && filters.tipo !== 'todos') {
      let rolId;
      if (filters.tipo === 'administrador') rolId = 1;
      else if (filters.tipo === 'propietario') rolId = 2;
      else rolId = 3;
      baseQuery += ` AND u.rol_id = $${paramCount++}`;
      params.push(rolId);
    }

    if (filters.search) {
      baseQuery += ` AND (u.nombre ILIKE $${paramCount} OR u.email ILIKE $${paramCount} OR u.telefono ILIKE $${paramCount})`;
      params.push(`%${filters.search}%`);
      paramCount++;
    }

    const countQuery = `SELECT COUNT(DISTINCT u.usuario_id) as total ${baseQuery}`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    const dataQuery = `
      SELECT 
        u.usuario_id as id,
        u.nombre,
        u.apellido,
        u.email,
        u.telefono,
        u.direccion,
        u.rol_id,
        u.estado,
        u.created_at as fecha_registro,
        u.last_login as ultima_actividad,
        CASE 
          WHEN u.rol_id = 1 THEN 'administrador'
          WHEN u.rol_id = 2 THEN 'propietario'
          ELSE 'cliente'
        END as tipo,
        COUNT(DISTINCT r.id) FILTER (WHERE u.rol_id = 3) as reservas_realizadas,
        COALESCE(SUM(r.precio_total) FILTER (WHERE u.rol_id = 3), 0) as gasto_total,
        COUNT(DISTINCT s.id) FILTER (WHERE u.rol_id = 2) as salones_publicados,
        COALESCE(AVG(res.puntuacion) FILTER (WHERE u.rol_id = 2), 0) as calificacion,
        COUNT(DISTINCT res.id) FILTER (WHERE u.rol_id = 2) as total_resenas,
        p.cuit,
        p.razon_social,
        p.direccion_comercial,
        p.foto_dni_frente,
        p.foto_dni_dorso
      ${baseQuery}
      GROUP BY u.usuario_id, p.id
      ORDER BY u.created_at DESC
      LIMIT $${paramCount++} OFFSET $${paramCount++}
    `;
    params.push(limit, offset);

    const result = await pool.query(dataQuery, params);
    return {
      data: result.rows,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  // Obtener usuario por ID
  static async getUsuarioById(userId) {
    const query = `
      SELECT 
        u.usuario_id as id,
        u.nombre,
        u.apellido,
        u.email,
        u.telefono,
        u.direccion,
        u.dni,
        u.rol_id,
        u.estado,
        u.created_at as fecha_registro,
        u.last_login as ultima_actividad,
        CASE 
          WHEN u.rol_id = 1 THEN 'administrador'
          WHEN u.rol_id = 2 THEN 'propietario'
          ELSE 'cliente'
        END as tipo,
        COUNT(DISTINCT r.id) FILTER (WHERE u.rol_id = 3) as reservas_realizadas,
        COALESCE(SUM(r.precio_total) FILTER (WHERE u.rol_id = 3), 0) as gasto_total,
        COUNT(DISTINCT s.id) FILTER (WHERE u.rol_id = 2) as salones_publicados,
        COALESCE(AVG(res.puntuacion) FILTER (WHERE u.rol_id = 2), 0) as calificacion,
        COUNT(DISTINCT res.id) FILTER (WHERE u.rol_id = 2) as total_resenas,
        (SELECT MAX(r2.created_at) FROM reservas r2 WHERE r2.usuario_id = u.usuario_id) as ultima_reserva,
        p.cuit,
        p.razon_social,
        p.direccion_comercial,
        p.foto_dni_frente,
        p.foto_dni_dorso
      FROM usuarios u
      LEFT JOIN reservas r ON u.usuario_id = r.usuario_id
      LEFT JOIN salones s ON u.usuario_id = s.usuario_id
      LEFT JOIN resenas res ON s.id = res.salon_id AND u.rol_id = 2
      LEFT JOIN propietarios p ON u.usuario_id = p.usuario_id AND u.rol_id = 2
      WHERE u.usuario_id = $1 AND u.rol_id IN (1, 2, 3)
      GROUP BY u.usuario_id, p.id
    `;

    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  // Obtener estadísticas generales
  static async getEstadisticas() {
    const query = `
      SELECT 
        COUNT(CASE WHEN rol_id IN (1, 2, 3) THEN 1 END) as total,
        COUNT(CASE WHEN estado = 'activo' AND rol_id IN (1, 2, 3) THEN 1 END) as activos,
        COUNT(CASE WHEN estado = 'suspendido' AND rol_id IN (1, 2, 3) THEN 1 END) as suspendidos,
        COUNT(CASE WHEN rol_id = 3 THEN 1 END) as clientes,
        COUNT(CASE WHEN rol_id = 2 THEN 1 END) as propietarios,
        COUNT(CASE WHEN rol_id = 1 THEN 1 END) as administradores
      FROM usuarios
      WHERE estado != 'inactivo'
    `;

    const result = await pool.query(query);
    return result.rows[0];
  }

  // Cambiar estado del usuario
  static async toggleUserStatus(userId, newStatus) {
    const query = `
      UPDATE usuarios 
      SET estado = $2, updated_at = NOW()
      WHERE usuario_id = $1
      RETURNING usuario_id, estado
    `;

    const result = await pool.query(query, [userId, newStatus]);
    return result.rows[0] || null;
  }

  // Soft delete
  static async deleteUsuario(userId) {
    const query = `
      UPDATE usuarios 
      SET estado = 'inactivo', updated_at = NOW()
      WHERE usuario_id = $1
      RETURNING usuario_id
    `;

    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  // Cambiar rol del usuario
  static async changeUserRole(userId, newRole) {
    const query = `
      UPDATE usuarios
      SET rol_id = $2, updated_at = NOW()
      WHERE usuario_id = $1
      RETURNING usuario_id, rol_id
    `;

    const result = await pool.query(query, [userId, newRole]);
    return result.rows[0] || null;
  }

  // ========================================
  // GESTIÓN DE SALONES
  // ========================================

  // Obtener todos los salones con información completa para admin
  static async getSalones(filtros = {}) {
    try {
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
          s.estado_aprobacion,
          s.created_at,
          s.updated_at,
          u.nombre as propietario_nombre,
          u.apellido as propietario_apellido,
          u.email as propietario_email,
          u.telefono as propietario_telefono,
          (
            SELECT COUNT(*) 
            FROM reservas r 
            WHERE r.salon_id = s.id 
            AND r.estado != 'cancelada'
            AND EXTRACT(MONTH FROM r.fecha_evento) = EXTRACT(MONTH FROM CURRENT_DATE)
            AND EXTRACT(YEAR FROM r.fecha_evento) = EXTRACT(YEAR FROM CURRENT_DATE)
          ) as reservas_mes_actual,
          (
            SELECT COUNT(*) 
            FROM reservas r 
            WHERE r.salon_id = s.id 
            AND r.estado != 'cancelada'
          ) as total_reservas,
          (
            SELECT url 
            FROM salon_fotos sf 
            WHERE sf.salon_id = s.id 
            AND sf.es_principal = true 
            LIMIT 1
          ) as foto_principal
        FROM salones s
        INNER JOIN usuarios u ON s.usuario_id = u.usuario_id
        WHERE 1=1
      `;

      const params = [];
      let paramIndex = 1;

      // Filtro por búsqueda (nombre del salón o propietario)
      if (filtros.busqueda && filtros.busqueda.trim() !== '') {
        query += ` AND (
          s.nombre ILIKE $${paramIndex} OR 
          u.nombre ILIKE $${paramIndex} OR 
          u.apellido ILIKE $${paramIndex}
        )`;
        params.push(`%${filtros.busqueda}%`);
        paramIndex++;
      }

      // Filtro por estado de aprobación
      if (filtros.estado && filtros.estado !== 'Todos') {
        // Mapear el estado del frontend al estado de la base de datos
        const estadoMap = {
          'Activo': 'aprobado',
          'Pendiente': 'pendiente',
          'Inactivo': 'rechazado'
        };
        const estadoDB = estadoMap[filtros.estado] || filtros.estado.toLowerCase();
        query += ` AND s.estado_aprobacion = $${paramIndex}`;
        params.push(estadoDB);
        paramIndex++;
      }

      // Filtro por propietario
      if (filtros.propietario && filtros.propietario !== 'Todos') {
        query += ` AND CONCAT(u.nombre, ' ', COALESCE(u.apellido, '')) = $${paramIndex}`;
        params.push(filtros.propietario);
        paramIndex++;
      }

      // Filtro por capacidad
      if (filtros.capacidad && filtros.capacidad !== 'Todos') {
        if (filtros.capacidad === 'Pequeño (< 100)') {
          query += ` AND s.capacidad < 100`;
        } else if (filtros.capacidad === 'Mediano (100-200)') {
          query += ` AND s.capacidad >= 100 AND s.capacidad <= 200`;
        } else if (filtros.capacidad === 'Grande (> 200)') {
          query += ` AND s.capacidad > 200`;
        }
      }

      query += ` ORDER BY s.created_at DESC`;

      const result = await pool.query(query, params);

      return result.rows.map(salon => ({
        ...salon,
        propietario: `${salon.propietario_nombre} ${salon.propietario_apellido || ''}`.trim(),
        ubicacion: `${salon.localidad}, ${salon.departamento}`,
        precio: parseFloat(salon.precio_base),
        reservas: parseInt(salon.reservas_mes_actual || 0),
        estado: salon.estado_aprobacion === 'aprobado' ? 'Activo' :
          salon.estado_aprobacion === 'pendiente' ? 'Pendiente' : 'Inactivo'
      }));
    } catch (error) {
      console.error('Error al obtener salones:', error);
      throw error;
    }
  }

  // Cambiar el estado de aprobación de un salón
  static async toggleSalonStatus(salonId, newStatus) {
    const query = `
      UPDATE salones 
      SET estado_aprobacion = $2, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, [salonId, newStatus]);
    return result.rows[0] || null;
  }

  // Eliminar un salón de forma permanente
  static async deleteSalon(salonId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Eliminar dependencias
      await client.query('DELETE FROM salon_fotos WHERE salon_id = $1', [salonId]);
      await client.query('DELETE FROM turnos_salon WHERE salon_id = $1', [salonId]);
      await client.query('DELETE FROM favoritos WHERE salon_id = $1', [salonId]);
      await client.query('DELETE FROM resenas WHERE salon_id = $1', [salonId]).catch(() => { }); // catch if table differs
      await client.query('DELETE FROM reservas WHERE salon_id = $1', [salonId]);

      // Eliminar salón
      const query = `
        DELETE FROM salones
        WHERE id = $1
        RETURNING id
      `;
      const result = await client.query(query, [salonId]);

      await client.query('COMMIT');
      return result.rows[0] || null;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error al eliminar salón:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // ========================================
  // GESTIÓN DE SOLICITUDES DE SALONES
  // ========================================

  // Obtener todas las solicitudes de salones
  static async obtenerSolicitudes(filtros = {}) {
    try {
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
          s.estado_aprobacion,
          s.motivo_rechazo,
          s.cambios_requeridos,
          s.fecha_solicitud,
          s.fecha_aprobacion,
          s.created_at,
          u.nombre as propietario_nombre,
          u.apellido as propietario_apellido,
          u.email as propietario_email,
          u.telefono as propietario_telefono,
          (
            SELECT COUNT(*) FROM salon_fotos sf WHERE sf.salon_id = s.id
          ) as cantidad_fotos
        FROM salones s
        INNER JOIN usuarios u ON s.usuario_id = u.usuario_id
        WHERE 1=1
      `;

      const params = [];
      let paramIndex = 1;

      // Filtrar por estado
      if (filtros.estado && filtros.estado !== 'todas') {
        query += ` AND s.estado_aprobacion = $${paramIndex}`;
        params.push(filtros.estado);
        paramIndex++;
      }

      query += ` ORDER BY 
        CASE s.estado_aprobacion 
          WHEN 'pendiente' THEN 1 
          WHEN 'en_revision' THEN 2
          WHEN 'requiere_cambios' THEN 3
          ELSE 4 
        END,
        s.fecha_solicitud DESC
      `;

      const result = await pool.query(query, params);

      // Obtener las fotos de cada salón
      const salonesConFotos = await Promise.all(
        result.rows.map(async (salon) => {
          const fotosQuery = `
            SELECT id, url, es_principal, orden
            FROM salon_fotos
            WHERE salon_id = $1
            ORDER BY es_principal DESC, orden ASC
          `;
          const fotosResult = await pool.query(fotosQuery, [salon.id]);

          return {
            ...salon,
            propietario_nombre_completo: `${salon.propietario_nombre} ${salon.propietario_apellido || ''}`.trim(),
            diasEspera: salon.fecha_solicitud
              ? Math.floor((new Date() - new Date(salon.fecha_solicitud)) / (1000 * 60 * 60 * 24))
              : 0,
            imagenes: fotosResult.rows
          };
        })
      );

      return salonesConFotos;
    } catch (error) {
      console.error('Error al obtener solicitudes:', error);
      throw error;
    }
  }

  // Obtener estadísticas de solicitudes
  static async obtenerEstadisticasSolicitudes() {
    try {
      const query = `
        SELECT 
          COUNT(*) FILTER (WHERE estado_aprobacion = 'pendiente') as pendientes,
          COUNT(*) FILTER (WHERE estado_aprobacion = 'en_revision') as en_revision,
          COUNT(*) FILTER (WHERE estado_aprobacion = 'requiere_cambios') as requiere_cambios,
          COUNT(*) FILTER (WHERE estado_aprobacion = 'aprobado') as aprobados,
          COUNT(*) FILTER (WHERE estado_aprobacion = 'rechazado') as rechazados,
          COUNT(*) as total
        FROM salones
      `;

      const result = await pool.query(query);
      return result.rows[0];
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw error;
    }
  }

  // Aprobar un salón
  static async aprobarSalon(salonId, adminId) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Obtener información del salón y propietario
      const salonQuery = `
        SELECT s.*, u.email, u.nombre as propietario_nombre
        FROM salones s
        INNER JOIN usuarios u ON s.usuario_id = u.usuario_id
        WHERE s.id = $1
      `;
      const salonResult = await client.query(salonQuery, [salonId]);

      if (salonResult.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      const salon = salonResult.rows[0];

      // Actualizar estado del salón
      const updateQuery = `
        UPDATE salones 
        SET estado_aprobacion = 'aprobado',
            fecha_aprobacion = CURRENT_TIMESTAMP,
            motivo_rechazo = NULL,
            cambios_requeridos = NULL,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `;
      const updateResult = await client.query(updateQuery, [salonId]);

      await client.query('COMMIT');

      // 🔹 Enviar email de notificación al propietario
      try {
        await enviarEmailAprobacionSalon({
          email: salon.email,
          nombrePropietario: salon.propietario_nombre,
          nombreSalon: salon.nombre,
          salonId: salon.id
        });
        console.log(`✅ Email de aprobación enviado a ${salon.email}`);
      } catch (emailError) {
        console.error('❌ Error al enviar email de aprobación:', emailError);
        // No lanzar error para no afectar la aprobación
      }

      return updateResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error al aprobar salón:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Rechazar un salón
  static async rechazarSalon(salonId, adminId, motivo) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Obtener información del salón
      const salonQuery = `
        SELECT s.*, u.email, u.nombre as propietario_nombre
        FROM salones s
        INNER JOIN usuarios u ON s.usuario_id = u.usuario_id
        WHERE s.id = $1
      `;
      const salonResult = await client.query(salonQuery, [salonId]);

      if (salonResult.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      const salon = salonResult.rows[0];

      // Actualizar estado
      const updateQuery = `
        UPDATE salones 
        SET estado_aprobacion = 'rechazado',
            motivo_rechazo = $1,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      const updateResult = await client.query(updateQuery, [motivo, salonId]);

      await client.query('COMMIT');

      // 🔹 Enviar email de notificación
      try {
        await enviarEmailRechazoSalon({
          email: salon.email,
          nombrePropietario: salon.propietario_nombre,
          nombreSalon: salon.nombre,
          motivo: motivo
        });
        console.log(`✅ Email de rechazo enviado a ${salon.email}`);
      } catch (emailError) {
        console.error('❌ Error al enviar email de rechazo:', emailError);
      }

      return updateResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error al rechazar salón:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Solicitar cambios
  static async solicitarCambios(salonId, adminId, cambiosRequeridos) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Obtener información del salón
      const salonQuery = `
        SELECT s.*, u.email, u.nombre as propietario_nombre
        FROM salones s
        INNER JOIN usuarios u ON s.usuario_id = u.usuario_id
        WHERE s.id = $1
      `;
      const salonResult = await client.query(salonQuery, [salonId]);

      if (salonResult.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      const salon = salonResult.rows[0];

      // Actualizar estado
      const updateQuery = `
        UPDATE salones 
        SET estado_aprobacion = 'requiere_cambios',
            cambios_requeridos = $1,
            motivo_rechazo = NULL,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      const updateResult = await client.query(updateQuery, [cambiosRequeridos, salonId]);

      await client.query('COMMIT');

      // 🔹 Enviar email de notificación
      try {
        await enviarEmailCambiosRequeridos({
          email: salon.email,
          nombrePropietario: salon.propietario_nombre,
          nombreSalon: salon.nombre,
          cambiosRequeridos: cambiosRequeridos,
          salonId: salon.id
        });
        console.log(`✅ Email de cambios requeridos enviado a ${salon.email}`);
      } catch (emailError) {
        console.error('❌ Error al enviar email de cambios:', emailError);
      }

      return updateResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error al solicitar cambios:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Cambiar estado a "en revisión"
  static async marcarEnRevision(salonId, adminId) {
    try {
      const updateQuery = `
        UPDATE salones 
        SET estado_aprobacion = 'en_revision',
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `;
      const result = await pool.query(updateQuery, [salonId]);

      if (result.rows.length === 0) {
        throw new Error('Salón no encontrado');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error al marcar en revisión:', error);
      throw error;
    }
  }

  // Obtener historial de cambios de un salón (simplificado sin tabla historial)
  static async obtenerHistorialSalon(salonId) {
    try {
      // Por ahora solo devolvemos el estado actual del salón
      const query = `
        SELECT 
          s.id,
          s.nombre,
          s.estado_aprobacion,
          s.motivo_rechazo,
          s.cambios_requeridos,
          s.fecha_solicitud,
          s.fecha_aprobacion,
          s.created_at,
          s.updated_at,
          u.nombre as propietario_nombre,
          u.email as propietario_email
        FROM salones s
        INNER JOIN usuarios u ON s.usuario_id = u.usuario_id
        WHERE s.id = $1
      `;

      const result = await pool.query(query, [salonId]);

      if (result.rows.length === 0) {
        return [];
      }


      // Devolver como array con un solo elemento (el estado actual)
      return [{
        ...result.rows[0],
        fecha_cambio: result.rows[0].updated_at,
        estado: result.rows[0].estado_aprobacion
      }];
    } catch (error) {
      console.error('Error al obtener historial:', error);
      throw error;
    }
  }

  // ========================================
  // ESTADÍSTICAS DEL DASHBOARD
  // ========================================

  // Obtener estadísticas completas para el dashboard del administrador
  static async getDashboardStats(meses = 1) {
    try {
      let dateConditionCurrent = '';
      let dateConditionPrevious = '';

      if (meses === 1) {
        // current month
        dateConditionCurrent = `EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE) AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)`;
        dateConditionPrevious = `EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '1 month') AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL '1 month')`;
      } else {
        // last X months
        dateConditionCurrent = `created_at >= CURRENT_DATE - INTERVAL '${meses} months'`;
        dateConditionPrevious = `created_at >= CURRENT_DATE - INTERVAL '${meses * 2} months' AND created_at < CURRENT_DATE - INTERVAL '${meses} months'`;
      }

      // Consulta principal de estadísticas optimizada con subconsultas
      const statsQuery = `
        SELECT 
          -- Usuarios
          (SELECT COUNT(*) FROM usuarios WHERE rol_id IN (1, 2, 3)) as total_usuarios,
          (SELECT COUNT(*) FROM usuarios WHERE estado = 'activo' AND rol_id IN (1, 2, 3)) as usuarios_activos,
          (SELECT COUNT(*) FROM usuarios WHERE rol_id = 2) as total_propietarios,
          
          -- Usuarios periodo anterior
          (SELECT COUNT(*) FROM usuarios WHERE rol_id IN (1, 2, 3) AND ${dateConditionPrevious}) as usuarios_mes_anterior,
          
          -- Propietarios periodo anterior
          (SELECT COUNT(*) FROM usuarios WHERE rol_id = 2 AND ${dateConditionPrevious}) as propietarios_mes_anterior,
          
          -- Salones
          (SELECT COUNT(*) FROM salones) as total_salones,
          (SELECT COUNT(*) FROM salones WHERE estado_aprobacion = 'aprobado') as salones_activos,
          
          -- Solicitudes pendientes
          (SELECT COUNT(*) FROM salones WHERE estado_aprobacion = 'pendiente') as solicitudes_pendientes,
          
          -- Reservas del periodo actual
          (SELECT COUNT(*) FROM reservas WHERE ${dateConditionCurrent} AND estado != 'cancelada') as reservas_mes,
          
          -- Reservas periodo anterior
          (SELECT COUNT(*) FROM reservas WHERE ${dateConditionPrevious} AND estado != 'cancelada') as reservas_mes_anterior,
          
          -- Ingresos del periodo actual
          (SELECT COALESCE(SUM(precio_total), 0) FROM reservas WHERE ${dateConditionCurrent} AND estado IN ('confirmada', 'completada')) as ingresos_mes,
          
          -- Ingresos periodo anterior
          (SELECT COALESCE(SUM(precio_total), 0) FROM reservas WHERE ${dateConditionPrevious} AND estado IN ('confirmada', 'completada')) as ingresos_mes_anterior,
          
          -- Reportes sin resolver
          (SELECT COUNT(*) FROM reportes WHERE estado = 'pendiente') as reportes_sin_resolver,
          
          -- Tasa de conversión
          (SELECT 
            CASE 
              WHEN COUNT(*) > 0 THEN ROUND((COUNT(*) FILTER (WHERE estado IN ('confirmada', 'completada'))::numeric / COUNT(*)::numeric * 100), 0)
              ELSE 0 
            END 
           FROM reservas 
           WHERE ${dateConditionCurrent}
          ) as tasa_conversion,
          
          -- Usuarios nuevos en el periodo
          (SELECT COUNT(*) FROM usuarios WHERE ${dateConditionCurrent}) as usuarios_nuevos_hoy
      `;

      const statsResult = await pool.query(statsQuery);
      const stats = statsResult.rows[0];

      // Calcular cambios porcentuales
      const calcularCambio = (actual, anterior) => {
        if (anterior === 0) return actual > 0 ? 100 : 0;
        return Math.round(((actual - anterior) / anterior) * 100);
      };

      const cambioUsuarios = calcularCambio(
        parseInt(stats.total_usuarios),
        parseInt(stats.total_usuarios) - parseInt(stats.usuarios_mes_anterior)
      );

      const cambioPropietarios = calcularCambio(
        parseInt(stats.total_propietarios),
        parseInt(stats.total_propietarios) - parseInt(stats.propietarios_mes_anterior)
      );

      const cambioReservas = calcularCambio(
        parseInt(stats.reservas_mes),
        parseInt(stats.reservas_mes_anterior)
      );

      const cambioIngresos = calcularCambio(
        parseFloat(stats.ingresos_mes),
        parseFloat(stats.ingresos_mes_anterior)
      );

      // Obtener actividad reciente
      const actividadQuery = `
        (
          SELECT 
            'Usuario registrado: ' || u.nombre || ' ' || COALESCE(u.apellido, '') as texto,
            u.created_at as fecha,
            'info' as tipo
          FROM usuarios u
          WHERE u.created_at >= NOW() - INTERVAL '24 hours'
          ORDER BY u.created_at DESC
          LIMIT 2
        )
        UNION ALL
        (
          SELECT 
            'Salón aprobado: ' || s.nombre as texto,
            s.fecha_aprobacion as fecha,
            'success' as tipo
          FROM salones s
          WHERE s.estado_aprobacion = 'aprobado' 
            AND s.fecha_aprobacion >= NOW() - INTERVAL '24 hours'
          ORDER BY s.fecha_aprobacion DESC
          LIMIT 2
        )
        UNION ALL
        (
          SELECT 
            'Nueva reserva confirmada - ' || s.nombre as texto,
            r.created_at as fecha,
            'info' as tipo
          FROM reservas r
          INNER JOIN salones s ON r.salon_id = s.id
          WHERE r.estado = 'confirmada' 
            AND r.created_at >= NOW() - INTERVAL '24 hours'
          ORDER BY r.created_at DESC
          LIMIT 2
        )
        ORDER BY fecha DESC
        LIMIT 5
      `;

      const actividadResult = await pool.query(actividadQuery);

      // Formatear actividad reciente con tiempo relativo
      const actividadReciente = actividadResult.rows.map(actividad => {
        const minutosTranscurridos = Math.floor((Date.now() - new Date(actividad.fecha).getTime()) / 60000);
        let tiempo;

        if (minutosTranscurridos < 60) {
          tiempo = `Hace ${minutosTranscurridos} min`;
        } else if (minutosTranscurridos < 1440) {
          const horas = Math.floor(minutosTranscurridos / 60);
          tiempo = `Hace ${horas} hora${horas > 1 ? 's' : ''}`;
        } else {
          const dias = Math.floor(minutosTranscurridos / 1440);
          tiempo = `Hace ${dias} día${dias > 1 ? 's' : ''}`;
        }

        return {
          texto: actividad.texto,
          tiempo: tiempo,
          tipo: actividad.tipo
        };
      });

      // Obtener top salones para evitar llamadas extra (robusto ante falta de reinicio)
      const topSalonesQuery = `
        SELECT 
          s.nombre,
          COUNT(r.id) as total_reservas
        FROM salones s
        LEFT JOIN reservas r ON s.id = r.salon_id
        GROUP BY s.id, s.nombre
        ORDER BY total_reservas DESC
        LIMIT 5
      `;
      const topSalonesResult = await pool.query(topSalonesQuery);
      const topSalones = topSalonesResult.rows.map(row => ({
        nombre: row.nombre,
        reservas: parseInt(row.total_reservas)
      }));

      // Retornar estadísticas completas
      return {
        totalUsuarios: parseInt(stats.total_usuarios),
        usuariosActivos: parseInt(stats.usuarios_activos),
        totalPropietarios: parseInt(stats.total_propietarios),
        totalSalones: parseInt(stats.total_salones),
        salonesActivos: parseInt(stats.salones_activos),
        reservasMes: parseInt(stats.reservas_mes),
        ingresosMes: parseFloat(stats.ingresos_mes),
        solicitudesPendientes: parseInt(stats.solicitudes_pendientes),
        reportesSinResolver: parseInt(stats.reportes_sin_resolver),
        tasaConversion: parseInt(stats.tasa_conversion),
        cambioUsuarios: cambioUsuarios,
        cambioPropietarios: cambioPropietarios,
        cambioReservas: cambioReservas,
        cambioIngresos: cambioIngresos,
        usuariosNuevosHoy: parseInt(stats.usuarios_nuevos_hoy),
        actividadReciente: actividadReciente,
        topSalones: topSalones
      };
    } catch (error) {
      console.error('Error al obtener estadísticas del dashboard:', error);
      throw error;
    }
  }

  // Obtener tendencia de reservas por período
  static async getTendenciaReservas(meses = 6) {
    try {
      // Validar que meses sea 1, 3, 6 o 12
      const mesesValidos = [1, 3, 6, 12];
      if (!mesesValidos.includes(meses)) {
        meses = 6; // Default
      }

      const query = `
        WITH meses_serie AS (
          SELECT 
            generate_series(
              date_trunc('month', CURRENT_DATE - INTERVAL '${Math.max(1, meses - 1)} months'),
              date_trunc('month', CURRENT_DATE),
              '1 month'::interval
            ) AS mes
        )
        SELECT 
          TO_CHAR(ms.mes, 'Mon') as mes_nombre,
          EXTRACT(MONTH FROM ms.mes) as mes_numero,
          EXTRACT(YEAR FROM ms.mes) as año,
          COALESCE(COUNT(r.id), 0) as total_reservas,
          COALESCE(SUM(CASE WHEN r.estado IN ('confirmada', 'completada') THEN r.precio_total ELSE 0 END), 0) as total_ingresos
        FROM meses_serie ms
        LEFT JOIN reservas r ON 
          date_trunc('month', r.created_at) = ms.mes
          AND r.estado != 'cancelada'
        GROUP BY ms.mes, mes_nombre, mes_numero, año
        ORDER BY ms.mes ASC
      `;

      const result = await pool.query(query);

      // Formatear nombres de meses en español
      const mesesES = {
        'Jan': 'Ene', 'Feb': 'Feb', 'Mar': 'Mar', 'Apr': 'Abr',
        'May': 'May', 'Jun': 'Jun', 'Jul': 'Jul', 'Aug': 'Ago',
        'Sep': 'Sep', 'Oct': 'Oct', 'Nov': 'Nov', 'Dec': 'Dic'
      };

      return result.rows.map(row => ({
        mes: mesesES[row.mes_nombre] || row.mes_nombre,
        total: parseInt(row.total_reservas), // Para compatibilidad con DashboardAdmin
        reservas: parseInt(row.total_reservas),
        ingresos: parseFloat(row.total_ingresos),
        mesNumero: parseInt(row.mes_numero),
        año: parseInt(row.año)
      }));
    } catch (error) {
      console.error('Error al obtener tendencia de reservas:', error);
      throw error;
    }
  }

  // Obtener top salones más reservados
  static async getTopSalones(limit = 5) {
    try {
      const query = `
        SELECT 
          s.nombre,
          COUNT(r.id) as total_reservas,
          COALESCE(SUM(r.precio_total) FILTER (WHERE r.estado IN ('confirmada', 'completada')), 0) as total_ingresos
        FROM salones s
        LEFT JOIN reservas r ON s.id = r.salon_id
        WHERE r.created_at >= CURRENT_DATE - INTERVAL '12 months'
        GROUP BY s.id, s.nombre
        ORDER BY total_reservas DESC
        LIMIT $1
      `;

      const result = await pool.query(query, [limit]);

      return result.rows.map(row => ({
        nombre: row.nombre,
        reservas: parseInt(row.total_reservas),
        ingresos: parseFloat(row.total_ingresos)
      }));
    } catch (error) {
      console.error('Error al obtener top salones:', error);
      throw error;
    }
  }
}
