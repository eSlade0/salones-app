import { pool } from '../db.js';

export const estadisticasService = {
  // Obtener estadísticas completas del propietario
  getEstadisticasCompletas: async (propietarioId) => {
    try {
      const [
        metricas,
        reservasPorMes,
        reservasRecientes,
        ingresosMensuales,
        resenasPorSalon
      ] = await Promise.all([
        estadisticasService.getMetricasPrincipales(propietarioId),
        estadisticasService.getReservasPorMes(propietarioId),
        estadisticasService.getReservasRecientes(propietarioId),
        estadisticasService.getIngresosMensuales(propietarioId),
        estadisticasService.getResenasPorSalon(propietarioId)
      ]);

      return {
        metricas,
        reservasPorMes,
        reservasRecientes,
        ingresosMensuales,
        resenasPromedio: resenasPorSalon
      };
    } catch (error) {
      console.error('Error en getEstadisticasCompletas:', error);
      throw error;
    }
  },

  // Métricas principales (para las cards superiores)
  getMetricasPrincipales: async (propietarioId, salonId = null) => {
    const query = `
      WITH mes_actual AS (
        SELECT 
          COUNT(*) as reservas_mes_actual,
          COALESCE(SUM(CASE WHEN estado IN ('confirmada', 'completada') THEN precio_total END), 0) as ingresos_mes_actual
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND DATE_TRUNC('month', r.fecha_evento) = DATE_TRUNC('month', CURRENT_DATE)
      ),
      mes_anterior AS (
        SELECT 
          COUNT(*) as reservas_mes_anterior,
          COALESCE(SUM(CASE WHEN estado IN ('confirmada', 'completada') THEN precio_total END), 0) as ingresos_mes_anterior
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND DATE_TRUNC('month', r.fecha_evento) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
      ),
      visitas_actual AS (
        SELECT COUNT(*) as visitas_mes_actual
        FROM salon_visitas v
        INNER JOIN salones s ON v.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND DATE_TRUNC('month', v.created_at) = DATE_TRUNC('month', CURRENT_DATE)
      ),
      visitas_anterior AS (
        SELECT COUNT(*) as visitas_mes_anterior
        FROM salon_visitas v
        INNER JOIN salones s ON v.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND DATE_TRUNC('month', v.created_at) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
      ),
      totales AS (
        SELECT 
          COUNT(*) as total_reservas,
          COUNT(CASE WHEN estado = 'confirmada' OR estado = 'completada' THEN 1 END) as reservas_confirmadas,
          COALESCE(AVG(CASE WHEN estado IN ('confirmada', 'completada') THEN precio_total END), 0) as ingreso_promedio
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
      )
      SELECT 
        ma.reservas_mes_actual,
        ma.ingresos_mes_actual,
        man.reservas_mes_anterior,
        man.ingresos_mes_anterior,
        va.visitas_mes_actual,
        van.visitas_mes_anterior,
        t.total_reservas,
        t.reservas_confirmadas,
        t.ingreso_promedio
      FROM mes_actual ma, mes_anterior man, visitas_actual va, visitas_anterior van, totales t
    `;

    const result = await pool.query(query, [propietarioId, salonId]);
    const data = result.rows[0];

    // Calcular cambios porcentuales
    const cambioReservas = data.reservas_mes_anterior > 0
      ? ((data.reservas_mes_actual - data.reservas_mes_anterior) / data.reservas_mes_anterior * 100).toFixed(1)
      : 0;

    const cambioIngresos = data.ingresos_mes_anterior > 0
      ? ((data.ingresos_mes_actual - data.ingresos_mes_anterior) / data.ingresos_mes_anterior * 100).toFixed(1)
      : 0;

    const cambioVisitas = data.visitas_mes_anterior > 0
      ? ((data.visitas_mes_actual - data.visitas_mes_anterior) / data.visitas_mes_anterior * 100).toFixed(1)
      : 0;

    // Calcular tasa de conversión (estimada como reservas confirmadas / total)
    const tasaConversion = data.total_reservas > 0
      ? (data.reservas_confirmadas / data.total_reservas * 100).toFixed(1)
      : 0;

    return {
      reservasTotales: {
        valor: parseInt(data.reservas_mes_actual) || 0,
        cambio: parseFloat(cambioReservas),
        periodo: 'este mes'
      },
      visitasTotales: {
        valor: parseInt(data.visitas_mes_actual) || 0,
        cambio: parseFloat(cambioVisitas),
        periodo: 'este mes'
      },
      ingresosTotales: {
        valor: parseFloat(data.ingresos_mes_actual) || 0,
        cambio: parseFloat(cambioIngresos),
        periodo: 'este mes'
      },
      tasaConversion: {
        valor: parseFloat(tasaConversion),
        cambio: 0,
        periodo: 'este mes'
      },
      ingresosPromedio: {
        valor: parseFloat(data.ingreso_promedio) || 0,
        cambio: 0,
        periodo: 'por reserva'
      }
    };
  },

  // Reservas por mes (últimos 6 meses)
  getReservasPorMes: async (propietarioId, salonId = null) => {
    const query = `
      SELECT 
        TO_CHAR(fecha_evento, 'Mon') as mes,
        EXTRACT(MONTH FROM fecha_evento) as mes_numero,
        COUNT(*) as total
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE s.usuario_id = $1
        AND ($2::integer IS NULL OR s.id = $2)
        AND fecha_evento >= CURRENT_DATE - INTERVAL '6 months'
        AND estado IN ('confirmada', 'completada', 'pendiente')
      GROUP BY mes_numero, mes
      ORDER BY mes_numero ASC
    `;

    const result = await pool.query(query, [propietarioId, salonId]);

    // Mapear nombres de meses en español
    const mesesEs = {
      'Jan': 'Ene', 'Feb': 'Feb', 'Mar': 'Mar',
      'Apr': 'Abr', 'May': 'May', 'Jun': 'Jun',
      'Jul': 'Jul', 'Aug': 'Ago', 'Sep': 'Sep',
      'Oct': 'Oct', 'Nov': 'Nov', 'Dec': 'Dic'
    };

    return result.rows.map(row => ({
      mes: mesesEs[row.mes] || row.mes,
      valor: parseInt(row.total)
    }));
  },

  // Ingresos mensuales
  getIngresosMensuales: async (propietarioId, salonId = null) => {
    const query = `
      SELECT 
        COALESCE(SUM(CASE WHEN DATE_TRUNC('month', fecha_evento) = DATE_TRUNC('month', CURRENT_DATE) 
          AND estado IN ('confirmada', 'completada') THEN precio_total END), 0) as mes_actual,
        COALESCE(SUM(CASE WHEN DATE_TRUNC('month', fecha_evento) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
          AND estado IN ('confirmada', 'completada') THEN precio_total END), 0) as mes_anterior
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE s.usuario_id = $1
        AND ($2::integer IS NULL OR s.id = $2)
    `;

    const result = await pool.query(query, [propietarioId, salonId]);
    const data = result.rows[0];

    const mesActual = parseFloat(data.mes_actual) || 0;
    const mesAnterior = parseFloat(data.mes_anterior) || 0;
    const crecimiento = mesAnterior > 0
      ? ((mesActual - mesAnterior) / mesAnterior * 100).toFixed(1)
      : 0;

    return {
      mesActual,
      mesAnterior,
      crecimiento: parseFloat(crecimiento)
    };
  },

  // Estadísticas de clientes
  getEstadisticasClientes: async (propietarioId, salonId = null) => {
    const query = `
      WITH clientes_mes_actual AS (
        SELECT DISTINCT r.usuario_id
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND DATE_TRUNC('month', r.created_at) = DATE_TRUNC('month', CURRENT_DATE)
      ),
      clientes_recurrentes AS (
        SELECT r.usuario_id, COUNT(*) as num_reservas
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
        GROUP BY r.usuario_id
        HAVING COUNT(*) > 1
      )
      SELECT 
        (SELECT COUNT(*) FROM clientes_mes_actual) as nuevos_clientes,
        (SELECT COUNT(*) FROM clientes_recurrentes) as clientes_recurrentes
    `;

    const result = await pool.query(query, [propietarioId, salonId]);
    return result.rows[0];
  },

  // Reseñas por salón del propietario
  getResenasPorSalon: async (propietarioId, salonId = null) => {
    const query = `
      SELECT 
        COUNT(*) as total_resenas,
        COALESCE(AVG(puntuacion), 0) as calificacion_promedio
      FROM resenas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE s.usuario_id = $1
        AND ($2::integer IS NULL OR s.id = $2)
    `;

    const result = await pool.query(query, [propietarioId, salonId]);
    const data = result.rows[0];

    return {
      total: parseInt(data.total_resenas) || 0,
      promedio: parseFloat(data.calificacion_promedio).toFixed(1) || 0
    };
  },

  // Reseñas recientes
  getResenasRecientes: async (propietarioId, limite = 3, salonId = null) => {
    const query = `
      SELECT 
        r.id,
        r.puntuacion,
        r.comentario,
        r.created_at,
        u.nombre as cliente_nombre,
        s.nombre as salon_nombre
      FROM resenas r
      INNER JOIN salones s ON r.salon_id = s.id
      INNER JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE s.usuario_id = $1
        AND ($3::integer IS NULL OR s.id = $3)
      ORDER BY r.created_at DESC
      LIMIT $2
    `;

    const result = await pool.query(query, [propietarioId, limite, salonId]);

    return result.rows.map(row => ({
      id: row.id,
      cliente: row.cliente_nombre,
      calificacion: parseFloat(row.puntuacion),
      comentario: row.comentario,
      fecha: row.created_at,
      salon: row.salon_nombre,
      avatar: row.cliente_nombre.split(' ').map(n => n[0]).join('').toUpperCase()
    }));
  },

  // Reservas recientes (últimas 5)
  getReservasRecientes: async (propietarioId, limite = 5, salonId = null) => {
    const query = `
      SELECT 
        r.id,
        r.fecha_evento,
        r.hora_inicio,
        r.estado,
        r.precio_total,
        s.nombre as salon_nombre,
        u.nombre as cliente_nombre
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      INNER JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE s.usuario_id = $1
        AND ($3::integer IS NULL OR s.id = $3)
      ORDER BY r.created_at DESC
      LIMIT $2
    `;

    const result = await pool.query(query, [propietarioId, limite, salonId]);
    return result.rows;
  },

  // Rendimiento mensual (eventos realizados, horas ocupadas, ocupación)
  getRendimientoMensual: async (propietarioId, salonId = null) => {
    const query = `
      WITH eventos_mes AS (
        SELECT 
          COUNT(*) as eventos_realizados,
          COALESCE(SUM(
            EXTRACT(EPOCH FROM (hora_fin::time - hora_inicio::time)) / 3600
          ), 0) as horas_ocupadas
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND DATE_TRUNC('month', r.fecha_evento) = DATE_TRUNC('month', CURRENT_DATE)
          AND estado IN ('confirmada', 'completada')
      )
      SELECT 
        eventos_realizados,
        ROUND(horas_ocupadas::numeric, 1) as horas_ocupadas
      FROM eventos_mes
    `;

    const result = await pool.query(query, [propietarioId, salonId]);
    const data = result.rows[0];

    // Calcular ocupación (asumiendo 8 horas disponibles por día, 30 días)
    const horasDisponibles = 8 * 30;
    const ocupacion = horasDisponibles > 0
      ? ((parseFloat(data.horas_ocupadas) / horasDisponibles) * 100).toFixed(0)
      : 0;

    return {
      eventosRealizados: parseInt(data.eventos_realizados) || 0,
      horasOcupadas: parseFloat(data.horas_ocupadas) || 0,
      ocupacionPromedio: parseInt(ocupacion)
    };
  }
};