import { useState, useEffect } from 'react';
import { estadisticasApi } from '../api/estadisticasApi';

export const useEstadisticas = (salonId = null, periodo = '6meses') => {
  const [estadisticas, setEstadisticas] = useState({
    metricas: {
      visitasTotales: { valor: 0, cambio: 0, periodo: 'este mes' },
      reservasTotales: { valor: 0, cambio: 0, periodo: 'este mes' },
      tasaConversion: { valor: 0, cambio: 0, periodo: 'este mes' },
      ingresosPromedio: { valor: 0, cambio: 0, periodo: 'por reserva' }
    },
    reservasPorMes: [],
    ingresos: {
      mesActual: 0,
      mesAnterior: 0,
      crecimiento: 0
    },
    resenas: {
      total: 0,
      promedio: 0,
      recientes: []
    },
    rendimiento: {
      eventosRealizados: 0,
      horasOcupadas: 0,
      ocupacionPromedio: 0
    },
    clientes: {
      nuevos: 0,
      recurrentes: 0
    }
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar todas las estadísticas
  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await estadisticasApi.getEstadisticasDashboard(salonId, periodo);
      setEstadisticas(data);
    } catch (err) {
      setError(err.message);
      console.error('Error al cargar estadísticas:', err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar solo métricas (más rápido)
  const cargarMetricas = async () => {
    try {
      const metricas = await estadisticasApi.getMetricasPrincipales(salonId, periodo);
      setEstadisticas(prev => ({
        ...prev,
        metricas
      }));
    } catch (err) {
      console.error('Error al cargar métricas:', err);
    }
  };

  // Refrescar todas las estadísticas
  const refetch = async () => {
    await cargarEstadisticas();
  };

  // Cargar datos iniciales
  useEffect(() => {
    cargarEstadisticas();
  }, [salonId, periodo]);

  return {
    // Estados
    estadisticas,
    loading,
    error,

    // Acciones
    cargarEstadisticas,
    cargarMetricas,
    refetch
  };
};