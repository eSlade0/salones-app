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
  getMetricasPrincipales: async (propietarioId, salonId = null, periodo = '6meses') => {
    // Definir rangos según el periodo para las métricas comparativas
    let currentFilter, prevFilter;

    if (periodo === 'esteyear') {
      currentFilter = `DATE_TRUNC('year', r.fecha_evento) = DATE_TRUNC('year', CURRENT_DATE)`;
      prevFilter = `DATE_TRUNC('year', r.fecha_evento) = DATE_TRUNC('year', CURRENT_DATE - INTERVAL '1 year')`;
    } else {
      // Default: mensual
      currentFilter = `DATE_TRUNC('month', r.fecha_evento) = DATE_TRUNC('month', CURRENT_DATE)`;
      prevFilter = `DATE_TRUNC('month', r.fecha_evento) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')`;
    }

    const query = `
      WITH mes_actual AS (
        SELECT 
          COUNT(*) as reservas_mes_actual,
          COUNT(CASE WHEN r.estado IN ('confirmada', 'completada') THEN 1 END) as confirmadas_mes_actual,
          COALESCE(SUM(CASE WHEN r.estado IN ('confirmada', 'completada') THEN r.precio_total ELSE 0 END), 0) as ingresos_mes_actual
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND ${currentFilter.replace(/r\./g, 'r.')} 
          AND r.estado != 'cancelada'
      ),
      mes_anterior AS (
        SELECT 
          COUNT(*) as reservas_mes_anterior,
          COALESCE(SUM(CASE WHEN r.estado IN ('confirmada', 'completada') THEN r.precio_total ELSE 0 END), 0) as ingresos_mes_anterior
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND ${prevFilter.replace(/r\./g, 'r.')}
          AND r.estado != 'cancelada'
      ),
      visitas AS (
        SELECT 
          COUNT(*) FILTER (WHERE DATE_TRUNC('month', v.created_at) = DATE_TRUNC('month', CURRENT_DATE)) as visitas_actual,
          COUNT(*) FILTER (WHERE DATE_TRUNC('month', v.created_at) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')) as visitas_anterior
        FROM salon_visitas v
        INNER JOIN salones s ON v.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
      ),
      totales AS (
        SELECT 
          COUNT(*) as total_reservas,
          COUNT(CASE WHEN r.estado IN ('confirmada', 'completada') THEN 1 END) as reservas_confirmadas,
          COALESCE(AVG(CASE WHEN r.estado IN ('confirmada', 'completada') THEN r.precio_total END), 0) as ingreso_promedio
        FROM reservas r
        INNER JOIN salones s ON r.salon_id = s.id
        WHERE s.usuario_id = $1
          AND ($2::integer IS NULL OR s.id = $2)
          AND r.estado != 'cancelada'
      )
      SELECT 
        ma.reservas_mes_actual,
        ma.confirmadas_mes_actual,
        ma.ingresos_mes_actual,
        man.reservas_mes_anterior,
        man.ingresos_mes_anterior,
        v.visitas_actual as visitas_mes_actual,
        v.visitas_anterior as visitas_mes_anterior,
        t.total_reservas,
        t.reservas_confirmadas,
        t.ingreso_promedio
      FROM mes_actual ma, mes_anterior man, visitas v, totales t
    `;

    const result = await pool.query(query, [propietarioId, salonId]);
    const d = result.rows[0];

    const calcularCambio = (actual, anterior) => {
      if (!anterior || parseFloat(anterior) === 0) return actual > 0 ? 100 : 0;
      return parseFloat(((actual - anterior) / anterior * 100).toFixed(1));
    };

    const periodoLabelMap = {
      'estemes': 'este mes',
      '6meses': 'últ. 6 meses',
      '12meses': 'últ. 12 meses',
      'esteyear': 'este año',
      'all': 'histórico'
    };
    const periodoLabel = periodoLabelMap[periodo] || 'este mes';

    return {
      reservasTotales: { valor: parseInt(d.reservas_mes_actual) || 0, cambio: calcularCambio(d.reservas_mes_actual, d.reservas_mes_anterior), periodo: periodoLabel },
      visitasTotales: { valor: parseInt(d.visitas_mes_actual) || 0, cambio: calcularCambio(d.visitas_mes_actual, d.visitas_mes_anterior), periodo: 'este mes' },
      ingresosTotales: { valor: parseFloat(d.ingresos_mes_actual) || 0, cambio: calcularCambio(d.ingresos_mes_actual, d.ingresos_mes_anterior), periodo: periodoLabel },
      tasaConversion: { valor: d.total_reservas > 0 ? parseFloat((d.reservas_confirmadas / d.total_reservas * 100).toFixed(1)) : 0, cambio: 0, periodo: 'total' },
      ingresosPromedio: { valor: parseFloat(d.ingreso_promedio) || 0, cambio: 0, periodo: 'por reserva' }
    };
  },

  // Reservas por periodo para el gráfico (Usa generate_series para ser robusto)
  getReservasPorMes: async (propietarioId, salonId = null, periodo = '6meses') => {
    let query;
    const p = periodo || '6meses';

    if (p === 'estemes') {
      // Días del mes (del 1 al último día)
      query = `
        WITH serie AS (
          SELECT generate_series(
            date_trunc('month', CURRENT_DATE),
            (date_trunc('month', CURRENT_DATE) + interval '1 month - 1 day')::date,
            '1 day'::interval
          )::date AS d
        )
        SELECT 
          EXTRACT(DAY FROM s.d) as label_num,
          COALESCE(COUNT(r.id), 0) as total
        FROM serie s
        LEFT JOIN (
          SELECT r.id, r.fecha_evento
          FROM reservas r
          INNER JOIN salones sa ON r.salon_id = sa.id
          WHERE sa.usuario_id = $1 AND ($2::integer IS NULL OR sa.id = $2) AND r.estado != 'cancelada'
        ) r ON r.fecha_evento::date = s.d
        GROUP BY s.d, label_num
        ORDER BY s.d ASC
      `;
    } else if (p === 'esteyear') {
      // Meses de Ene a Dic del año actual
      query = `
        WITH serie AS (
          SELECT generate_series(
            date_trunc('year', CURRENT_DATE),
            date_trunc('year', CURRENT_DATE) + interval '11 months',
            '1 month'::interval
          )::date AS d
        )
        SELECT 
          EXTRACT(MONTH FROM s.d) as label_num,
          COALESCE(COUNT(r.id), 0) as total
        FROM serie s
        LEFT JOIN (
          SELECT r.id, r.fecha_evento
          FROM reservas r
          INNER JOIN salones sa ON r.salon_id = sa.id
          WHERE sa.usuario_id = $1 AND ($2::integer IS NULL OR sa.id = $2) AND r.estado != 'cancelada'
        ) r ON date_trunc('month', r.fecha_evento)::date = s.d
        GROUP BY s.d, label_num
        ORDER BY s.d ASC
      `;
    } else {
      // Rolling months (6 o 12)
      const mesesSerie = (p === '12meses' || p === 'all') ? 11 : 5;
      query = `
        WITH serie AS (
          SELECT generate_series(
            date_trunc('month', CURRENT_DATE - INTERVAL '${mesesSerie} months'),
            date_trunc('month', CURRENT_DATE),
            '1 month'::interval
          )::date AS d
        )
        SELECT 
          EXTRACT(MONTH FROM s.d) as label_num,
          COALESCE(COUNT(r.id), 0) as total
        FROM serie s
        LEFT JOIN (
          SELECT r.id, r.fecha_evento
          FROM reservas r
          INNER JOIN salones sa ON r.salon_id = sa.id
          WHERE sa.usuario_id = $1 AND ($2::integer IS NULL OR sa.id = $2) AND r.estado != 'cancelada'
        ) r ON date_trunc('month', r.fecha_evento)::date = s.d
        GROUP BY s.d, label_num
        ORDER BY s.d ASC
      `;
    }

    const result = await pool.query(query, [propietarioId, salonId]);
    const nombresMeses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    return result.rows.map(row => {
      const val = parseInt(row.label_num);
      return {
        mes: p === 'estemes' ? val.toString() : nombresMeses[val - 1],
        valor: parseInt(row.total)
      };
    });
  },

  getIngresosMensuales: async (propietarioId, salonId = null) => {
    const stats = await estadisticasService.getMetricasPrincipales(propietarioId, salonId, '6meses');
    return {
      mesActual: stats.ingresosTotales.valor,
      mesAnterior: 0,
      crecimiento: stats.ingresosTotales.cambio
    };
  },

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
        SELECT r.usuario_id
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

  getResenasPorSalon: async (propietarioId, salonId = null) => {
    const query = `
      SELECT COUNT(*) as total, COALESCE(AVG(puntuacion), 0) as promedio
      FROM resenas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE s.usuario_id = $1 AND ($2::integer IS NULL OR s.id = $2)
    `;
    const result = await pool.query(query, [propietarioId, salonId]);
    return {
      total: parseInt(result.rows[0].total),
      promedio: parseFloat(result.rows[0].promedio).toFixed(1)
    };
  },

  getResenasRecientes: async (propietarioId, limite = 3, salonId = null) => {
    const query = `
      SELECT r.id, r.puntuacion, r.comentario, r.created_at, u.nombre as cliente, s.nombre as salon
      FROM resenas r
      INNER JOIN salones s ON r.salon_id = s.id
      INNER JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE s.usuario_id = $1 AND ($3::integer IS NULL OR s.id = $3)
      ORDER BY r.created_at DESC LIMIT $2
    `;
    const result = await pool.query(query, [propietarioId, limite, salonId]);
    return result.rows.map(row => ({
      ...row,
      calificacion: parseFloat(row.puntuacion),
      fecha: row.created_at,
      avatar: row.cliente ? row.cliente.charAt(0).toUpperCase() : 'U'
    }));
  },

  getReservasRecientes: async (propietarioId, limite = 5, salonId = null) => {
    const query = `
      SELECT 
        r.id, 
        r.fecha_evento, 
        r.hora_inicio, 
        r.estado, 
        r.precio_total, 
        s.nombre as salon_nombre,
        CASE 
          WHEN r.tipo_cliente = 'cliente_externo' THEN r.cliente_nombre_manual
          ELSE COALESCE(u.nombre || ' ' || u.apellido, r.cliente_nombre_manual)
        END as cliente_nombre
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      LEFT JOIN usuarios u ON r.usuario_id = u.usuario_id
      WHERE s.usuario_id = $1 AND ($3::integer IS NULL OR s.id = $3)
      ORDER BY r.created_at DESC LIMIT $2
    `;
    const result = await pool.query(query, [propietarioId, limite, salonId]);
    return result.rows.map(r => ({
      ...r,
      cliente: r.cliente_nombre,
      monto: r.precio_total
    }));
  },

  getRendimientoMensual: async (propietarioId, salonId = null) => {
    const query = `
      SELECT 
        COUNT(*) as eventos_realizados,
        COALESCE(SUM(EXTRACT(EPOCH FROM (hora_fin::time - hora_inicio::time)) / 3600), 0) as horas_ocupadas
      FROM reservas r
      INNER JOIN salones s ON r.salon_id = s.id
      WHERE s.usuario_id = $1 AND ($2::integer IS NULL OR s.id = $2)
        AND date_trunc('month', r.fecha_evento) = date_trunc('month', CURRENT_DATE)
        AND r.estado IN ('confirmada', 'completada')
    `;
    const result = await pool.query(query, [propietarioId, salonId]);
    const d = result.rows[0];
    const horasDisponibles = 240; // 8 horas * 30 días aprox
    return {
      eventosRealizados: parseInt(d.eventos_realizados),
      horasOcupadas: parseFloat(d.horas_ocupadas),
      ocupacionPromedio: Math.round((parseFloat(d.horas_ocupadas) / horasDisponibles) * 100) || 0
    };
  }
};