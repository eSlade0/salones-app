import { pool } from '../db.js';
import nodemailer from 'nodemailer';
import { EMAIL_CONFIG } from '../config.js';

// Configurar transporter para emails
const transporter = nodemailer.createTransport({
    host: EMAIL_CONFIG.host,
    port: EMAIL_CONFIG.port,
    secure: EMAIL_CONFIG.secure,
    auth: {
        user: EMAIL_CONFIG.user,
        pass: EMAIL_CONFIG.pass,
    },
});

/**
 * ========================================
 * ENDPOINT AUTENTICADO (Usuario)
 * ========================================
 */

/**
 * Crear pregunta - Requiere autenticación
 */
export const crearPregunta = async (req, res) => {
    try {
        const { pregunta } = req.body;
        const usuario_id = req.user.id; // Del token JWT (req.user viene de authMiddleware)

        // Validación
        if (!pregunta || pregunta.trim() === '') {
            return res.status(400).json({
                message: 'La pregunta es obligatoria'
            });
        }

        const { rows } = await pool.query(
            `INSERT INTO preguntas_usuarios (usuario_id, pregunta, estado)
       VALUES ($1, $2, 'pendiente')
       RETURNING *`,
            [usuario_id, pregunta.trim()]
        );

        return res.status(201).json({
            message: 'Pregunta enviada exitosamente',
            pregunta: rows[0]
        });
    } catch (error) {
        console.error('Error al crear pregunta:', error);
        return res.status(500).json({
            message: 'Error al enviar la pregunta',
            error: error.message
        });
    }
};

/**
 * ========================================
 * ENDPOINTS ADMIN
 * ========================================
 */

/**
 * Obtener todas las preguntas con datos del usuario - Solo Admin
 */
export const getTodasLasPreguntas = async (req, res) => {
    try {
        const { estado } = req.query;

        let query = `
      SELECT 
        p.id,
        p.pregunta,
        p.respuesta,
        p.estado,
        p.creado_en,
        p.respondido_en,
        p.respondido_por,
        u.usuario_id as usuario_id,
        u.nombre as usuario_nombre,
        u.email as usuario_email,
        admin.nombre as respondido_por_nombre
      FROM preguntas_usuarios p
      INNER JOIN usuarios u ON p.usuario_id = u.usuario_id
      LEFT JOIN usuarios admin ON p.respondido_por = admin.usuario_id
      WHERE 1=1
    `;

        const params = [];
        let paramIndex = 1;

        if (estado && (estado === 'pendiente' || estado === 'respondida')) {
            query += ` AND p.estado = $${paramIndex}`;
            params.push(estado);
            paramIndex++;
        }

        query += ' ORDER BY p.creado_en DESC';

        const { rows } = await pool.query(query, params);

        return res.json(rows);
    } catch (error) {
        console.error('Error al obtener preguntas:', error);
        return res.status(500).json({
            message: 'Error al obtener las preguntas',
            error: error.message
        });
    }
};

/**
 * Actualizar estado de pregunta - Solo Admin
 */
export const actualizarEstado = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        // Validación
        if (!estado || !['pendiente', 'respondida'].includes(estado)) {
            return res.status(400).json({
                message: 'Estado inválido. Debe ser "pendiente" o "respondida"'
            });
        }

        const { rows } = await pool.query(
            'UPDATE preguntas_usuarios SET estado = $1 WHERE id = $2 RETURNING *',
            [estado, id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Pregunta no encontrada' });
        }

        return res.json({
            message: `Pregunta marcada como ${estado}`,
            pregunta: rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar estado:', error);
        return res.status(500).json({
            message: 'Error al actualizar el estado',
            error: error.message
        });
    }
};

/**
 * Alternar estado de pregunta (pendiente <-> respondida) - Solo Admin
 */
export const toggleEstado = async (req, res) => {
    try {
        const { id } = req.params;

        const { rows } = await pool.query(
            `UPDATE preguntas_usuarios 
       SET estado = CASE 
         WHEN estado = 'pendiente' THEN 'respondida'
         ELSE 'pendiente'
       END
       WHERE id = $1
       RETURNING *`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Pregunta no encontrada' });
        }

        return res.json({
            message: `Pregunta marcada como ${rows[0].estado}`,
            pregunta: rows[0]
        });
    } catch (error) {
        console.error('Error al cambiar estado:', error);
        return res.status(500).json({
            message: 'Error al cambiar el estado',
            error: error.message
        });
    }
};

/**
 * Responder pregunta con envío de email - Solo Admin
 */
export const responderPregunta = async (req, res) => {
    try {
        const { id } = req.params;
        const { respuesta } = req.body;
        const admin_id = req.user.id; // ID del admin que responde

        // Validación
        if (!respuesta || respuesta.trim() === '') {
            return res.status(400).json({
                message: 'La respuesta es obligatoria'
            });
        }

        // Actualizar pregunta con respuesta
        const { rows } = await pool.query(
            `UPDATE preguntas_usuarios 
       SET respuesta = $1, 
           estado = 'respondida',
           respondido_en = NOW(),
           respondido_por = $2
       WHERE id = $3
       RETURNING *`,
            [respuesta.trim(), admin_id, id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Pregunta no encontrada' });
        }

        const pregunta = rows[0];

        // Obtener datos del usuario para enviar email
        const { rows: usuarioRows } = await pool.query(
            'SELECT nombre, email FROM usuarios WHERE usuario_id = $1',
            [pregunta.usuario_id]
        );

        if (usuarioRows.length > 0) {
            const usuario = usuarioRows[0];

            // Enviar email al usuario
            try {
                const mailOptions = {
                    from: `"${EMAIL_CONFIG.fromName}" <${EMAIL_CONFIG.from}>`,
                    to: usuario.email,
                    subject: 'Respuesta a tu pregunta - Salones App',
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <h2 style="color: #059669;">¡Hemos respondido tu pregunta!</h2>
                            <p>Hola <strong>${usuario.nombre}</strong>,</p>
                            <p>Tu pregunta ha sido respondida por nuestro equipo:</p>
                            
                            <div style="background-color: #f3f4f6; padding: 15px; border-left: 4px solid #059669; margin: 20px 0;">
                                <p style="margin: 0; color: #6b7280; font-size: 14px;"><strong>Tu pregunta:</strong></p>
                                <p style="margin: 5px 0 0 0;">${pregunta.pregunta}</p>
                            </div>
                            
                            <div style="background-color: #ecfdf5; padding: 15px; border-left: 4px solid #10b981; margin: 20px 0;">
                                <p style="margin: 0; color: #059669; font-size: 14px;"><strong>Nuestra respuesta:</strong></p>
                                <p style="margin: 5px 0 0 0;">${respuesta.replace(/\n/g, '<br>')}</p>
                            </div>
                            
                            <p>Si tienes más preguntas, no dudes en contactarnos.</p>
                            <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
                                Saludos,<br>
                                El equipo de Salones App
                            </p>
                        </div>
                    `
                };

                await transporter.sendMail(mailOptions);
            } catch (emailError) {
                console.error('Error al enviar email:', emailError);
                // No fallar la operación si el email falla
            }
        }

        return res.json({
            message: 'Pregunta respondida y email enviado al usuario',
            pregunta: rows[0]
        });
    } catch (error) {
        console.error('Error al responder pregunta:', error);
        return res.status(500).json({
            message: 'Error al responder la pregunta',
            error: error.message
        });
    }
};

/**
 * Eliminar pregunta - Solo Admin
 */
export const eliminarPregunta = async (req, res) => {
    try {
        const { id } = req.params;

        const { rows } = await pool.query(
            'DELETE FROM preguntas_usuarios WHERE id = $1 RETURNING id',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Pregunta no encontrada' });
        }

        return res.json({
            message: 'Pregunta eliminada exitosamente',
            id: rows[0].id
        });
    } catch (error) {
        console.error('Error al eliminar pregunta:', error);
        return res.status(500).json({
            message: 'Error al eliminar la pregunta',
            error: error.message
        });
    }
};

/**
 * Obtener estadísticas de preguntas - Solo Admin
 */
export const getEstadisticas = async (req, res) => {
    try {
        const { rows } = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE estado = 'pendiente') as pendientes,
        COUNT(*) FILTER (WHERE estado = 'respondida') as respondidas
      FROM preguntas_usuarios
    `);

        return res.json(rows[0]);
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        return res.status(500).json({
            message: 'Error al obtener estadísticas',
            error: error.message
        });
    }
};
