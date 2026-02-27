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

// Actualizar perfil del usuario autenticado
export const actualizarPerfil = async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const { nombre, apellido, email, telefono, cuit, direccion_comercial } = req.body;

        // Validar campos obligatorios
        if (!nombre || !apellido || !email) {
            return res.status(400).json({ error: 'Nombre, apellido y email son obligatorios' });
        }

        // Iniciar transacción
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Actualizar tabla usuarios
            await client.query(
                `UPDATE usuarios 
                 SET nombre = $1, apellido = $2, email = $3, telefono = $4, updated_at = NOW()
                 WHERE usuario_id = $5`,
                [nombre, apellido, email, telefono || null, usuarioId]
            );

            // Si es propietario (rol_id = 2), actualizar también tabla propietarios
            if (req.user.role === 2 && (cuit || direccion_comercial)) {
                await client.query(
                    `UPDATE propietarios 
                     SET cuit = COALESCE($1, cuit), 
                         direccion_comercial = COALESCE($2, direccion_comercial),
                         updated_at = NOW()
                     WHERE usuario_id = $3`,
                    [cuit, direccion_comercial, usuarioId]
                );
            }

            await client.query('COMMIT');

            res.json({ message: 'Perfil actualizado exitosamente' });

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }

    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        res.status(500).json({ error: 'Error al actualizar perfil' });
    }
};

// Actualizar preferencias de notificaciones
export const actualizarNotificaciones = async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const { notif_reservas, notif_mensajes, notif_cambios } = req.body;

        // Validar que al menos un campo esté presente
        if (notif_reservas === undefined && notif_mensajes === undefined && notif_cambios === undefined) {
            return res.status(400).json({ error: 'Debes proporcionar al menos una preferencia de notificación' });
        }

        // Actualizar preferencias en tabla propietarios
        await pool.query(
            `UPDATE propietarios 
             SET notif_reservas = COALESCE($1, notif_reservas),
                 notif_mensajes = COALESCE($2, notif_mensajes),
                 notif_cambios = COALESCE($3, notif_cambios),
                 updated_at = NOW()
             WHERE usuario_id = $4`,
            [notif_reservas, notif_mensajes, notif_cambios, usuarioId]
        );

        res.json({ message: 'Preferencias de notificaciones actualizadas exitosamente' });

    } catch (error) {
        console.error('Error al actualizar notificaciones:', error);
        res.status(500).json({ error: 'Error al actualizar notificaciones' });
    }
};
