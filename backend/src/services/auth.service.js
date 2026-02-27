// src/services/auth.service.js
import bcrypt from "bcrypt";
import { pool } from "../db.js";

export class AuthService {

  // Verificar si el email ya existe
  static async checkEmailExists(email) {
    const result = await pool.query(
      "SELECT usuario_id FROM usuarios WHERE email = $1",
      [email]
    );
    return result.rows.length > 0;
  }

  // Verificar si el DNI ya existe
  static async checkDNIExists(dni) {
    const result = await pool.query(
      "SELECT usuario_id FROM usuarios WHERE dni = $1",
      [dni]
    );
    return result.rows.length > 0;
  }

  // Verificar si el CUIT ya existe (solo para propietarios)
  static async checkCUITExists(cuit) {
    const result = await pool.query(
      "SELECT id FROM propietarios WHERE cuit = $1",
      [cuit]
    );
    return result.rows.length > 0;
  }

  // Crear usuario cliente (rol_id = 3)
  static async createCliente(userData) {
    const {
      nombre, apellido, email, telefono, password,
      fecha_nacimiento, direccion, dni, receiveNews
    } = userData;

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO usuarios
        (nombre, apellido, email, telefono, password_hash, rol_id,
         fecha_nacimiento, direccion, dni, estado,
         email_verified, telefono_verified, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW(), NOW())
       RETURNING usuario_id, nombre, apellido, email, rol_id, estado`,
      [
        nombre, apellido, email, telefono || null, hashedPassword, 3,
        fecha_nacimiento || null, direccion || null, dni || null,
        "activo", false, false
      ]
    );

    return result.rows[0];
  }

  // Crear usuario propietario (rol_id = 2) + registro en tabla propietarios
  static async createPropietario(userData, archivos) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const {
        nombre, apellido, email, telefono, password,
        fecha_nacimiento, direccion, dni, receiveNews,
        cuit, razon_social, direccion_comercial
      } = userData;

      // Hashear contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // 1. Insertar en tabla usuarios
      const userResult = await client.query(
        `INSERT INTO usuarios
          (nombre, apellido, email, telefono, password_hash, rol_id,
           fecha_nacimiento, direccion, dni, estado,
           email_verified, telefono_verified, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW(), NOW())
         RETURNING usuario_id, nombre, apellido, email, rol_id, estado`,
        [
          nombre, apellido, email, telefono || null, hashedPassword, 2,
          fecha_nacimiento || null, direccion || null, dni || null,
          "activo", false, false
        ]
      );

      const usuario = userResult.rows[0];

      // 2. Insertar en tabla propietarios
      const propietarioResult = await client.query(
        `INSERT INTO propietarios
          (usuario_id, cuit, razon_social, direccion_comercial,
           foto_dni_frente, foto_dni_dorso, estado_verificacion, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
         RETURNING id, estado_verificacion`,
        [
          usuario.usuario_id,
          cuit,
          razon_social || null,
          direccion_comercial,
          archivos.foto_dni_frente || null,
          archivos.foto_dni_dorso || null,
          'pendiente'
        ]
      );

      await client.query('COMMIT');

      return {
        usuario,
        propietario: propietarioResult.rows[0]
      };

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Obtener usuario por email (para login)
  static async getUserByEmail(email) {
    const result = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1",
      [email]
    );
    return result.rows[0];
  }

  // Actualizar last_login
  static async updateLastLogin(usuario_id) {
    await pool.query(
      "UPDATE usuarios SET last_login = NOW(), updated_at = NOW() WHERE usuario_id = $1",
      [usuario_id]
    );
  }

  // Reactivar usuario (limpiar suspensión)
  static async reactivateUser(usuario_id) {
    await pool.query(
      `UPDATE usuarios 
       SET estado = 'activo', 
           suspension_end_date = NULL, 
           suspension_reason = NULL 
       WHERE usuario_id = $1`,
      [usuario_id]
    );
  }

  // Obtener información completa del propietario
  static async getPropietarioCompleto(usuario_id) {
    const result = await pool.query(
      `SELECT 
        u.usuario_id, u.nombre, u.apellido, u.email, u.telefono, u.dni,
        p.id as propietario_id, p.cuit, p.razon_social, p.direccion_comercial,
        p.estado_verificacion, p.fecha_verificacion,
        p.notif_reservas, p.notif_mensajes, p.notif_cambios
       FROM usuarios u
       INNER JOIN propietarios p ON u.usuario_id = p.usuario_id
       WHERE u.usuario_id = $1`,
      [usuario_id]
    );
    return result.rows[0];
  }

  // Obtener usuario por ID
  static async getUserById(usuario_id) {
    const result = await pool.query(
      "SELECT * FROM usuarios WHERE usuario_id = $1",
      [usuario_id]
    );
    return result.rows[0];
  }

  // Actualizar contraseña
  static async updatePassword(usuario_id, password_hash) {
    await pool.query(
      "UPDATE usuarios SET password_hash = $1, updated_at = NOW() WHERE usuario_id = $2",
      [password_hash, usuario_id]
    );
  }
}
