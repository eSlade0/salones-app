// src/services/admin.service.js
import { pool } from "../db.js";

export class AdminService {
  
  // Obtener todos los usuarios con filtros y paginación
  static async getUsuarios(filters = {}) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    // Construir la consulta base con filtros
    let baseQuery = `
      FROM usuarios u
      LEFT JOIN reservas r ON u.usuario_id = r.usuario_id
      LEFT JOIN salones s ON u.usuario_id = s.usuario_id
      LEFT JOIN resenas res ON s.id = res.salon_id AND u.rol_id = 2
      WHERE u.rol_id IN (1, 2, 3)
    `;

    const params = [];
    let paramCount = 1;

    // Filtro por estado
    if (filters.estado && filters.estado !== 'todos') {
      baseQuery += ` AND u.estado = $${paramCount++}`;
      params.push(filters.estado);
    }

    // Filtro por tipo (administrador=1, propietario=2, cliente=3)
    if (filters.tipo && filters.tipo !== 'todos') {
      let rolId;
      if (filters.tipo === 'administrador') rolId = 1;
      else if (filters.tipo === 'propietario') rolId = 2;
      else rolId = 3;
      baseQuery += ` AND u.rol_id = $${paramCount++}`;
      params.push(rolId);
    }

    // Filtro por búsqueda
    if (filters.search) {
      baseQuery += ` AND (u.nombre ILIKE $${paramCount} OR u.email ILIKE $${paramCount} OR u.telefono ILIKE $${paramCount})`;
      params.push(`%${filters.search}%`);
      paramCount++;
    }

    // Consulta para obtener el total
    const countQuery = `SELECT COUNT(DISTINCT u.usuario_id) as total ${baseQuery}`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    // Consulta para obtener los datos paginados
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
        COUNT(DISTINCT res.id) FILTER (WHERE u.rol_id = 2) as total_resenas
      ${baseQuery}
      GROUP BY u.usuario_id 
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
        p.razon_social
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
    `;

    const result = await pool.query(query);
    return result.rows[0];
  }

  // Cambiar estado del usuario (suspender/activar)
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

  // Soft delete: marcar usuario como eliminado (estado = 'inactivo')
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

  // Cambiar rol del usuario (promover/demote)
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
}

