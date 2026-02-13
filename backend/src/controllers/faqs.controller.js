import { pool } from '../db.js';

/**
 * ========================================
 * ENDPOINTS PÚBLICOS
 * ========================================
 */

/**
 * Obtener todas las FAQs activas (para página pública)
 */
export const getFaqsPublicas = async (req, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT id, titulo, categoria, contenido, detalles, orden
       FROM preguntas_frecuentes 
       WHERE activa = true 
       ORDER BY orden ASC, id ASC`
        );

        return res.json(rows);
    } catch (error) {
        console.error('Error al obtener FAQs públicas:', error);
        return res.status(500).json({
            message: 'Error al obtener las preguntas frecuentes',
            error: error.message
        });
    }
};

/**
 * Obtener FAQ por ID
 */
export const getFaqPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const { rows } = await pool.query(
            `SELECT id, titulo, categoria, contenido, detalles, orden, activa
       FROM preguntas_frecuentes 
       WHERE id = $1`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'FAQ no encontrada' });
        }

        return res.json(rows[0]);
    } catch (error) {
        console.error('Error al obtener FAQ:', error);
        return res.status(500).json({
            message: 'Error al obtener la pregunta frecuente',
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
 * Obtener todas las FAQs (incluyendo inactivas) - Solo Admin
 */
export const getAllFaqs = async (req, res) => {
    try {
        const { categoria, activa } = req.query;

        let query = 'SELECT * FROM preguntas_frecuentes WHERE 1=1';
        const params = [];
        let paramIndex = 1;

        if (categoria) {
            query += ` AND categoria = $${paramIndex}`;
            params.push(categoria);
            paramIndex++;
        }

        if (activa !== undefined) {
            query += ` AND activa = $${paramIndex}`;
            params.push(activa === 'true');
            paramIndex++;
        }

        query += ' ORDER BY orden ASC, id ASC';

        const { rows } = await pool.query(query, params);

        return res.json(rows);
    } catch (error) {
        console.error('Error al obtener todas las FAQs:', error);
        return res.status(500).json({
            message: 'Error al obtener las preguntas frecuentes',
            error: error.message
        });
    }
};

/**
 * Crear nueva FAQ - Solo Admin
 */
export const crearFaq = async (req, res) => {
    try {
        const { titulo, categoria, contenido, detalles, orden, activa } = req.body;

        // Validaciones
        if (!titulo || !categoria) {
            return res.status(400).json({
                message: 'Título y categoría son obligatorios'
            });
        }

        const categoriasValidas = ['reservas', 'publicar', 'pagos', 'cuenta'];
        if (!categoriasValidas.includes(categoria)) {
            return res.status(400).json({
                message: 'Categoría inválida. Debe ser: reservas, publicar, pagos o cuenta'
            });
        }

        const { rows } = await pool.query(
            `INSERT INTO preguntas_frecuentes 
       (titulo, categoria, contenido, detalles, orden, activa)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
            [
                titulo,
                categoria,
                contenido || null,
                detalles ? JSON.stringify(detalles) : null,
                orden || 0,
                activa !== undefined ? activa : true
            ]
        );

        return res.status(201).json({
            message: 'FAQ creada exitosamente',
            faq: rows[0]
        });
    } catch (error) {
        console.error('Error al crear FAQ:', error);
        return res.status(500).json({
            message: 'Error al crear la pregunta frecuente',
            error: error.message
        });
    }
};

/**
 * Actualizar FAQ existente - Solo Admin
 */
export const actualizarFaq = async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, categoria, contenido, detalles, orden, activa } = req.body;

        // Verificar que la FAQ existe
        const { rows: existing } = await pool.query(
            'SELECT id FROM preguntas_frecuentes WHERE id = $1',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: 'FAQ no encontrada' });
        }

        // Validar categoría si se proporciona
        if (categoria) {
            const categoriasValidas = ['reservas', 'publicar', 'pagos', 'cuenta'];
            if (!categoriasValidas.includes(categoria)) {
                return res.status(400).json({
                    message: 'Categoría inválida. Debe ser: reservas, publicar, pagos o cuenta'
                });
            }
        }

        // Construir query dinámica solo con campos proporcionados
        const updates = [];
        const params = [];
        let paramIndex = 1;

        if (titulo !== undefined) {
            updates.push(`titulo = $${paramIndex}`);
            params.push(titulo);
            paramIndex++;
        }

        if (categoria !== undefined) {
            updates.push(`categoria = $${paramIndex}`);
            params.push(categoria);
            paramIndex++;
        }

        if (contenido !== undefined) {
            updates.push(`contenido = $${paramIndex}`);
            params.push(contenido);
            paramIndex++;
        }

        if (detalles !== undefined) {
            updates.push(`detalles = $${paramIndex}`);
            params.push(detalles ? JSON.stringify(detalles) : null);
            paramIndex++;
        }

        if (orden !== undefined) {
            updates.push(`orden = $${paramIndex}`);
            params.push(orden);
            paramIndex++;
        }

        if (activa !== undefined) {
            updates.push(`activa = $${paramIndex}`);
            params.push(activa);
            paramIndex++;
        }

        if (updates.length === 0) {
            return res.status(400).json({ message: 'No se proporcionaron campos para actualizar' });
        }

        params.push(id);
        const query = `
      UPDATE preguntas_frecuentes 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

        const { rows } = await pool.query(query, params);

        return res.json({
            message: 'FAQ actualizada exitosamente',
            faq: rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar FAQ:', error);
        return res.status(500).json({
            message: 'Error al actualizar la pregunta frecuente',
            error: error.message
        });
    }
};

/**
 * Eliminar FAQ (soft delete desactivando) - Solo Admin
 */
export const eliminarFaq = async (req, res) => {
    try {
        const { id } = req.params;
        const { permanente } = req.query; // ?permanente=true para eliminar de BD

        if (permanente === 'true') {
            // Eliminación permanente
            const { rows } = await pool.query(
                'DELETE FROM preguntas_frecuentes WHERE id = $1 RETURNING id',
                [id]
            );

            if (rows.length === 0) {
                return res.status(404).json({ message: 'FAQ no encontrada' });
            }

            return res.json({
                message: 'FAQ eliminada permanentemente',
                id: rows[0].id
            });
        } else {
            // Soft delete (desactivar)
            const { rows } = await pool.query(
                'UPDATE preguntas_frecuentes SET activa = false WHERE id = $1 RETURNING *',
                [id]
            );

            if (rows.length === 0) {
                return res.status(404).json({ message: 'FAQ no encontrada' });
            }

            return res.json({
                message: 'FAQ desactivada exitosamente',
                faq: rows[0]
            });
        }
    } catch (error) {
        console.error('Error al eliminar FAQ:', error);
        return res.status(500).json({
            message: 'Error al eliminar la pregunta frecuente',
            error: error.message
        });
    }
};

/**
 * Reordenar múltiples FAQs - Solo Admin
 */
export const reordenarFaqs = async (req, res) => {
    try {
        const { ordenes } = req.body; // Espera array: [{id: 1, orden: 0}, {id: 2, orden: 1}, ...]

        if (!Array.isArray(ordenes) || ordenes.length === 0) {
            return res.status(400).json({
                message: 'Se requiere un array de órdenes'
            });
        }

        // Usar transacción para actualizar todos los órdenes
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            for (const item of ordenes) {
                await client.query(
                    'UPDATE preguntas_frecuentes SET orden = $1 WHERE id = $2',
                    [item.orden, item.id]
                );
            }

            await client.query('COMMIT');

            return res.json({
                message: 'FAQs reordenadas exitosamente',
                actualizadas: ordenes.length
            });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Error al reordenar FAQs:', error);
        return res.status(500).json({
            message: 'Error al reordenar las preguntas frecuentes',
            error: error.message
        });
    }
};

/**
 * Activar/Desactivar FAQ - Solo Admin
 */
export const toggleFaqActiva = async (req, res) => {
    try {
        const { id } = req.params;

        const { rows } = await pool.query(
            'UPDATE preguntas_frecuentes SET activa = NOT activa WHERE id = $1 RETURNING *',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'FAQ no encontrada' });
        }

        return res.json({
            message: `FAQ ${rows[0].activa ? 'activada' : 'desactivada'} exitosamente`,
            faq: rows[0]
        });
    } catch (error) {
        console.error('Error al cambiar estado de FAQ:', error);
        return res.status(500).json({
            message: 'Error al cambiar el estado de la FAQ',
            error: error.message
        });
    }
};
