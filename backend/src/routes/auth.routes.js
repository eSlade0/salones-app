import { Router } from "express";
import bcrypt from "bcrypt";
import { pool } from "../db.js";

const router = Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { nombre, apellido, email, telefono, password } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    // ¿Ya existe el usuario?
    const userExists = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email]);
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
      [nombre, apellido, email, telefono, hashedPassword, 3] // rol_id = 3 = cliente
    );

    res.status(201).json({ message: "Usuario registrado con éxito", user: result.rows[0] });
  } catch (error) {
    console.error("Error en /register:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

export default router;
