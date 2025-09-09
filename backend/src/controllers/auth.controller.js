import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

//Registro de usuario
export const registerUser = async (req, res) => {
  try {
    const { nombre, apellido, email, telefono, password } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ error: "Todos los campos son obligatorios" });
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
      `INSERT INTO usuarios (nombre, apellido, email, telefono, password_hash, rol_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING usuario_id, nombre, apellido, email, rol_id`,
      [nombre, apellido, email, telefono, hashedPassword, 3]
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

//Login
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
      },
    });
  } catch (error) {
    console.error("Error en loginUser:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
};
