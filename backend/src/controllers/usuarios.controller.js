import { pool } from '../db.js';

// Buscar usuarios por nombre o email (solo para propietarios)
export const buscarUsuarios = async (req, res) => {
    try {
        const { query } = req.query;

        if (!query || query.trim().length < 2) {
            return res.status(400).json({ error: 'La búsqueda debe tener al menos 2 caracteres' });
        }

        const searchTerm = `%${query.trim()}%`;

        const result = await pool.query(
            `SELECT 
        usuario_id,
        nombre,
        email,
        telefono
      FROM usuarios
      WHERE 
        (nombre ILIKE $1 OR email ILIKE $1)
        AND rol_id = 3
      ORDER BY nombre
      LIMIT 10`,
            [searchTerm]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error al buscar usuarios:', error);
        res.status(500).json({ error: 'Error al buscar usuarios' });
    }
};
