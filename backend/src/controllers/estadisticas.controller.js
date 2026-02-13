import { estadisticasService } from '../services/estadisticas.service.js';
import { reservasService } from '../services/reservas.service.js';
import { pdfService } from '../services/pdf.service.js';

// Obtener estadísticas completas del dashboard
export const getEstadisticasDashboard = async (req, res) => {
    try {
        const propietarioId = req.user.id;
        const salonId = req.query.salonId ? parseInt(req.query.salonId) : null;
        const periodo = req.query.periodo || '6meses';

        const [
            metricas,
            reservasPorMes,
            ingresosMensuales,
            resenas,
            resenasRecientes,
            rendimiento,
            clientes,
            reservasRecientes,
            proximosEventos
        ] = await Promise.all([
            estadisticasService.getMetricasPrincipales(propietarioId, salonId, periodo),
            estadisticasService.getReservasPorMes(propietarioId, salonId, periodo),
            estadisticasService.getIngresosMensuales(propietarioId, salonId),
            estadisticasService.getResenasPorSalon(propietarioId, salonId),
            estadisticasService.getResenasRecientes(propietarioId, 3, salonId),
            estadisticasService.getRendimientoMensual(propietarioId, salonId),
            estadisticasService.getEstadisticasClientes(propietarioId, salonId),
            estadisticasService.getReservasRecientes(propietarioId, 5, salonId),
            reservasService.getReservasProximas(propietarioId, 5, salonId)
        ]);

        res.json({
            metricas: {
                visitasTotales: metricas.visitasTotales,
                reservasTotales: metricas.reservasTotales,
                tasaConversion: metricas.tasaConversion,
                ingresosPromedio: metricas.ingresosPromedio
            },
            reservasPorMes,
            ingresos: ingresosMensuales,
            resenas: {
                total: resenas.total,
                promedio: parseFloat(resenas.promedio),
                recientes: resenasRecientes
            },
            rendimiento: {
                eventosRealizados: rendimiento.eventosRealizados,
                horasOcupadas: rendimiento.horasOcupadas,
                ocupacionPromedio: rendimiento.ocupacionPromedio
            },
            clientes: {
                nuevos: parseInt(clientes.nuevos_clientes) || 0,
                recurrentes: parseInt(clientes.clientes_recurrentes) || 0
            },
            reservasRecientes,
            proximosEventos
        });
    } catch (error) {
        console.error('Error en getEstadisticasDashboard:', error);
        res.status(500).json({ error: error.message });
    }
};

// Exportar reporte PDF
export const exportarReportePdf = async (req, res) => {
    try {
        const propietarioId = req.user.id;
        const salonId = req.query.salonId ? parseInt(req.query.salonId) : null;
        const periodo = req.query.periodo || '6meses';

        // Recolectar toda la información necesaria para el PDF
        // Reutilizamos la lógica del dashboard para consistencia
        const [
            metricas,
            reservasPorMes,
            resenas,
            rendimiento,
            clientes,
            reservasRecientes
        ] = await Promise.all([
            estadisticasService.getMetricasPrincipales(propietarioId, salonId, periodo),
            estadisticasService.getReservasPorMes(propietarioId, salonId, periodo),
            estadisticasService.getResenasPorSalon(propietarioId, salonId),
            estadisticasService.getRendimientoMensual(propietarioId, salonId),
            estadisticasService.getEstadisticasClientes(propietarioId, salonId),
            estadisticasService.getReservasRecientes(propietarioId, 20, salonId) // Más para el reporte
        ]);

        const data = {
            metricas,
            reservasPorMes,
            resenas,
            rendimiento,
            clientes,
            reservasRecientes
        };

        await pdfService.generateStatsReport(data, res);
    } catch (error) {
        console.error('Error al exportar PDF:', error);
        res.status(500).json({ error: 'Error al generar el reporte PDF' });
    }
};

// Obtener solo métricas principales (más rápido)
export const getMetricasPrincipales = async (req, res) => {
    try {
        const propietarioId = req.user.id;
        const salonId = req.query.salonId ? parseInt(req.query.salonId) : null;
        const periodo = req.query.periodo || '6meses';
        const metricas = await estadisticasService.getMetricasPrincipales(propietarioId, salonId, periodo);
        res.json(metricas);
    } catch (error) {
        console.error('Error en getMetricasPrincipales:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener reservas por mes
export const getReservasPorMes = async (req, res) => {
    try {
        const propietarioId = req.user.id;
        const salonId = req.query.salonId ? parseInt(req.query.salonId) : null;
        const periodo = req.query.periodo || '6meses';
        const reservas = await estadisticasService.getReservasPorMes(propietarioId, salonId, periodo);
        res.json(reservas);
    } catch (error) {
        console.error('Error en getReservasPorMes:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener reseñas recientes
export const getResenasRecientes = async (req, res) => {
    try {
        const propietarioId = req.user.id;
        const salonId = req.query.salonId ? parseInt(req.query.salonId) : null;
        const limite = parseInt(req.query.limite) || 5;
        const resenas = await estadisticasService.getResenasRecientes(propietarioId, limite, salonId);
        res.json(resenas);
    } catch (error) {
        console.error('Error en getResenasRecientes:', error);
        res.status(500).json({ error: error.message });
    }
};