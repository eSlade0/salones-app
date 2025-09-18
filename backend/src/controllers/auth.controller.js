import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

// Registro de usuario
export const registerUser = async (req, res) => {
  try {
    const {
      nombre,
      apellido,
      email,
      telefono,
      password,
      fecha_nacimiento,
      direccion,
      dni,
      avatar_url,
    } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ error: "Todos los campos obligatorios: nombre, apellido, email, password" });
    }

    // ¿Ya existe el usuario?
    const userExists = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1",
      [email]
    );
    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: "El email ya está registrado" });
    }

    // Hashear password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar en DB
    const result = await pool.query(
      `INSERT INTO usuarios 
        (nombre, apellido, email, telefono, password_hash, rol_id, 
         fecha_nacimiento, direccion, dni, avatar_url, estado, 
         email_verified, telefono_verified, last_login, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6,
               $7, $8, $9, $10, $11,
               $12, $13, $14, NOW(), NOW())
       RETURNING usuario_id, nombre, apellido, email, rol_id, estado`,
      [
        nombre,
        apellido,
        email,
        telefono || null,
        hashedPassword,
        3, // rol_id default
        fecha_nacimiento || null,
        direccion || null,
        dni || null,
        avatar_url || null,
        "activo",         // estado por defecto
        false,            // email_verified
        false,            // telefono_verified
        null              // last_login
      ]
    );

    res.status(201).json({
      message: "Usuario registrado con éxito",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Error en registerUser:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
};

// Login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email]);
    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Usuario no encontrado" });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(400).json({ error: "Contraseña incorrecta" });
    }

    // Actualizar last_login
    await pool.query(
      "UPDATE usuarios SET last_login = NOW(), updated_at = NOW() WHERE usuario_id = $1",
      [user.usuario_id]
    );

    const token = jwt.sign(
      { id: user.usuario_id, role: user.rol_id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login exitoso",
      token,
      user: {
        id: user.usuario_id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        rol: user.rol_id,
        estado: user.estado,
        last_login: new Date(),
      },
    });
  } catch (error) {
    console.error("Error en loginUser:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
};
