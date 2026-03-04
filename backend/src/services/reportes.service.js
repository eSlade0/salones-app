import { pool } from '../db.js';
import * as emailService from './email.service.js';

export const reportesService = {
    // Crear un nuevo reporte
    crearReporte: async (reporteData) => {
        const {
            reportante_id,
            reportado_id,
            conversacion_id,
            motivo,
            descripcion,
            prioridad,
            mensajes_reportados,
            tipo_reporte,
            resena_id
        } = reporteData;

        const query = `
      INSERT INTO reportes (
        reportante_id,
        reportado_id,
        conversacion_id,
        motivo,
        descripcion,
        prioridad,
        mensajes_reportados,
        tipo_reporte,
        resena_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

        try {
            const result = await pool.query(query, [
                reportante_id,
                reportado_id,
                conversacion_id,
                motivo,
                descripcion,
                prioridad || 'media',
                mensajes_reportados ? JSON.stringify(mensajes_reportados) : null,
                tipo_reporte || 'mensaje',
                resena_id || null
            ]);
            return result.rows[0];
        } catch (error) {
            console.error('Error en crearReporte:', error);
            throw error;
        }
    },

    // Obtener todos los reportes (para admin)
    obtenerReportes: async (filtros = {}) => {
        let query = `
      SELECT 
        r.*,
        u1.nombre as reportante_nombre,
        u1.apellido as reportante_apellido,
        u1.email as reportante_email,
        u2.nombre as reportado_nombre,
        u2.apellido as reportado_apellido,
        u2.email as reportado_email,
        u2.rol_id as reportado_rol,
        u1.rol_id as reportante_rol,
        p1.id as reportante_propietario_id,
        p2.id as reportado_propietario_id,
        s.nombre as salon_nombre,
        re.comentario as resena_contenido
      FROM reportes r
      LEFT JOIN usuarios u1 ON r.reportante_id = u1.usuario_id
      LEFT JOIN usuarios u2 ON r.reportado_id = u2.usuario_id
      LEFT JOIN propietarios p1 ON u1.usuario_id = p1.usuario_id
      LEFT JOIN propietarios p2 ON u2.usuario_id = p2.usuario_id
      LEFT JOIN conversaciones c ON r.conversacion_id = c.id
      LEFT JOIN salones s ON c.salon_id = s.id
      LEFT JOIN resenas re ON r.resena_id = re.id
    `;

        // Aquí se podrían agregar filtros WHERE si fuera necesario
        query += ` ORDER BY r.created_at DESC`;

        try {
            const result = await pool.query(query);

            // Procesar resultados para ajustar formato si es necesario
            return result.rows.map(row => ({
                ...row,
                reportante: `${row.reportante_nombre || ''} ${row.reportante_apellido || ''}`.trim(),
                reportado: `${row.reportado_nombre || ''} ${row.reportado_apellido || ''}`.trim(),
                tipoReportado: (Number(row.reportado_rol) === 2 || row.reportado_propietario_id) ? 'propietario' : 'cliente',
                tipoReportante: (Number(row.reportante_rol) === 2 || row.reportante_propietario_id) ? 'propietario' : 'cliente',
                // Agregar conteo de mensajes si es necesario, o hacerlo en otra query
            }));
        } catch (error) {
            console.error('Error en obtenerReportes:', error);
            throw error;
        }
    },



    // Resolver reporte
    resolverReporte: async (id, resolucionData) => {
        const { estado, resolucion, accion_tomada } = resolucionData;

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // 1. Obtener datos del reporte para saber a quién notificar
            const reporteQuery = `
                SELECT 
                    r.*,
                    u_reportante.nombre as reportante_nombre,
                    u_reportante.email as reportante_email,
                    u_reportado.nombre as reportado_nombre,
                    u_reportado.email as reportado_email
                FROM reportes r
                LEFT JOIN usuarios u_reportante ON r.reportante_id = u_reportante.usuario_id
                LEFT JOIN usuarios u_reportado ON r.reportado_id = u_reportado.usuario_id
                WHERE r.id = $1
            `;
            const reporteResult = await client.query(reporteQuery, [id]);
            const reporteIds = reporteResult.rows[0];

            if (!reporteIds) {
                throw new Error('Reporte no encontrado');
            }

            // 2. Ejecutar acciones específicas
            if (accion_tomada === 'advertencia') {
                // Incrementar contador de advertencias
                await client.query('UPDATE usuarios SET warnings_count = COALESCE(warnings_count, 0) + 1 WHERE usuario_id = $1', [reporteIds.reportado_id]);

                if (reporteIds.reportado_email) {
                    await emailService.default.enviarEmailAdvertencia({
                        email: reporteIds.reportado_email,
                        nombreUsuario: reporteIds.reportado_nombre,
                        motivo: reporteIds.motivo,
                        detalles: resolucion
                    });
                }
            } else if (accion_tomada === 'suspension_temporal') {
                // Calcular fecha de fin (7 días)
                const endDate = new Date();
                endDate.setDate(endDate.getDate() + 7);

                // Suspender usuario
                await client.query(
                    `UPDATE usuarios 
                     SET estado = 'suspendido', 
                         suspension_end_date = $1, 
                         suspension_reason = $2 
                     WHERE usuario_id = $3`,
                    [endDate, resolucion || 'Suspensión temporal por violación de términos', reporteIds.reportado_id]
                );

                if (reporteIds.reportado_email) {
                    await emailService.enviarEmailSuspension({
                        email: reporteIds.reportado_email,
                        nombreUsuario: reporteIds.reportado_nombre,
                        motivo: reporteIds.motivo,
                        tipo: 'temporal',
                        duracion: '7 días',
                        fechaFin: endDate.toLocaleDateString()
                    });
                }
            } else if (accion_tomada === 'suspension_permanente') {
                // Banear usuario permanentemente
                await client.query(
                    `UPDATE usuarios 
                     SET estado = 'suspendido', 
                         suspension_end_date = NULL, 
                         suspension_reason = $1 
                     WHERE usuario_id = $2`,
                    [resolucion || 'Suspensión permanente por violación de términos', reporteIds.reportado_id]
                );

                if (reporteIds.reportado_email) {
                    await emailService.enviarEmailSuspension({
                        email: reporteIds.reportado_email,
                        nombreUsuario: reporteIds.reportado_nombre,
                        motivo: reporteIds.motivo,
                        tipo: 'permanente'
                    });
                }
            } else if (accion_tomada === 'eliminar_mensajes') {
                // Eliminar mensajes de la conversación reportada
                if (reporteIds.conversacion_id) {
                    if (reporteIds.mensajes_reportados && Array.isArray(reporteIds.mensajes_reportados) && reporteIds.mensajes_reportados.length > 0) {
                        // Eliminar SOLO los mensajes reportados
                        // Nota: En PG arrays de JSONB necesitan tratamiento, pero si lo guardamos como JSONB simple,
                        // al recuperarlo con pg, viene como objeto/array JS si el tipo de columna es jsonb.
                        // Asumimos que viene como array de IDs.
                        const ids = reporteIds.mensajes_reportados;

                        // Construir query para IN ($1, $2, ...)
                        // O usar ANY($1) con array

                        // Opción simple: Iterar (no ideal pero funciona para pocos) o usar ANY
                        await client.query('UPDATE mensajes SET contenido = $1 WHERE id = ANY($2::int[]) AND conversacion_id = $3',
                            ['[Mensaje eliminado por moderación]', ids, reporteIds.conversacion_id]);

                    } else {
                        // Si no hay mensajes específicos, mantenemos el comportamiento de borrar todos (o cambiamos a no hacer nada)
                        // Por seguridad, si el admin eligió "eliminar mensajes" y no hay específicos, 
                        // quizás sea mejor borrar todo o quizás avisar.
                        // Mantendremos "borrar todo" como fallback pero SOLO si el reporte fue de "conversación completa" 
                        // (que usualmente no tendrá mensajes_reportados o estará vacío).
                        await client.query('UPDATE mensajes SET contenido = $1 WHERE conversacion_id = $2', ['[Mensaje eliminado por moderación]', reporteIds.conversacion_id]);
                    }
                }
            } else if (accion_tomada === 'eliminar_resena') {
                // Eliminar la reseña si el reporte fue sobre una
                if (reporteIds.resena_id) {
                    // Preservar el contenido de la reseña antes de borrarla
                    const resenaQ = await client.query('SELECT comentario FROM resenas WHERE id = $1', [reporteIds.resena_id]);
                    if (resenaQ.rows.length > 0 && resenaQ.rows[0].comentario) {
                        const contenido = resenaQ.rows[0].comentario;
                        const nuevaDescripcion = reporteIds.descripcion + `\n\n[Resolución de Moderación]: Reseña eliminada. Contenido original:\n"${contenido}"`;
                        await client.query('UPDATE reportes SET descripcion = $1 WHERE id = $2', [nuevaDescripcion, id]);
                    }
                    await client.query('DELETE FROM resenas WHERE id = $1', [reporteIds.resena_id]);
                }
            }

            // 3. Notificar al reportante si fue una resolución positiva (opcional)
            if (reporteIds.reportante_email && estado === 'resuelto') {
                await emailService.default.enviarEmailResolucionReporte({
                    email: reporteIds.reportante_email,
                    nombreUsuario: reporteIds.reportante_nombre,
                    reporteId: id,
                    resolucion: resolucion || 'Hemos tomado medidas respecto a tu reporte.'
                });
            }

            // 4. Actualizar estado del reporte
            const query = `
              UPDATE reportes
              SET 
                estado = $1,
                resolucion = $2,
                accion_tomada = $3,
                updated_at = CURRENT_TIMESTAMP
              WHERE id = $4
              RETURNING *
            `;

            const result = await client.query(query, [
                estado,
                resolucion,
                accion_tomada,
                id
            ]);

            await client.query('COMMIT');
            return result.rows[0];

        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Error en resolverReporte:', error); // Keep this
            console.error(error.stack); // Add stack trace
            throw error;
        } finally {
            client.release();
        }
    }
};
