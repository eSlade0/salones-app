import { reportesService } from '../services/reportes.service.js';

export const reportesController = {
    crearReporte: async (req, res) => {
        try {
            const {
                reportado_id,
                conversacion_id,
                motivo,
                descripcion,
                prioridad,
                mensajes_reportados,
                tipo_reporte,
                resena_id
            } = req.body;

            const reportante_id = req.user.id; // Asumiendo autenticación middleware

            if (!motivo || (!conversacion_id && !resena_id)) {
                return res.status(400).json({ error: 'Faltan campos obligatorios' });
            }

            const nuevoReporte = await reportesService.crearReporte({
                reportante_id,
                reportado_id,
                conversacion_id,
                motivo,
                descripcion,
                prioridad,
                mensajes_reportados,
                tipo_reporte: tipo_reporte || 'mensaje',
                resena_id: resena_id || null
            });

            res.status(201).json(nuevoReporte);
        } catch (error) {
            console.error('Error al crear reporte:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    obtenerReportes: async (req, res) => {
        try {
            // Verificar rol de admin si es necesario
            if (req.user.rol !== 1 && req.user.rol !== 'admin') { // Asumiendo 1 es admin
                // return res.status(403).json({ error: 'No autorizado' });
                // Por ahora lo dejo abierto o asumo que el middleware de ruta lo maneja
            }

            const reportes = await reportesService.obtenerReportes();
            res.json(reportes);
        } catch (error) {
            console.error('Error al obtener reportes:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    resolverReporte: async (req, res) => {
        try {
            const { id } = req.params;
            const { estado, resolucion, accion_tomada } = req.body;

            if (!estado) {
                return res.status(400).json({ error: 'El estado es requerido' });
            }

            const reporteActualizado = await reportesService.resolverReporte(id, {
                estado,
                resolucion,
                accion_tomada
            });

            if (!reporteActualizado) {
                return res.status(404).json({ error: 'Reporte no encontrado' });
            }

            res.json(reporteActualizado);
        } catch (error) {
            console.error('Error al resolver reporte:', error);
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    }
};
