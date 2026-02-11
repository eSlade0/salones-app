import { estadisticasService } from '../services/estadisticas.service.js';
import { reservasService } from '../services/reservas.service.js';

// Obtener estadísticas completas del dashboard
export const getEstadisticasDashboard = async (req, res) => {
    try {
        const propietarioId = req.user.id;
        const salonId = req.query.salonId ? parseInt(req.query.salonId) : null;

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
            estadisticasService.getMetricasPrincipales(propietarioId, salonId),
            estadisticasService.getReservasPorMes(propietarioId, salonId),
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
                visitasTotales: {
                    valor: 0, // No hay tracking, se puede agregar después
                    cambio: 0,
                    periodo: 'este mes'
                },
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

// Obtener solo métricas principales (más rápido)
export const getMetricasPrincipales = async (req, res) => {
    try {
        const propietarioId = req.user.id;
        const salonId = req.query.salonId ? parseInt(req.query.salonId) : null;
        const metricas = await estadisticasService.getMetricasPrincipales(propietarioId, salonId);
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
        const meses = parseInt(req.query.meses) || 6;
        const reservas = await estadisticasService.getReservasPorMes(propietarioId, salonId);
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