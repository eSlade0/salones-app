const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const estadisticasApi = {
  // Obtener todas las estadísticas del dashboard
  getEstadisticasDashboard: async () => {
    const response = await fetch(`${API_BASE_URL}/estadisticas`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener las estadísticas');
    }

    return response.json();
  },

  // Obtener solo métricas principales (más rápido)
  getMetricasPrincipales: async () => {
    const response = await fetch(`${API_BASE_URL}/estadisticas/metricas`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener las métricas');
    }

    return response.json();
  },

  // Obtener reservas por mes
  getReservasPorMes: async (meses = 6) => {
    const response = await fetch(`${API_BASE_URL}/estadisticas/reservas-por-mes?meses=${meses}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener reservas por mes');
    }

    return response.json();
  },

  // Obtener reseñas recientes
  getResenasRecientes: async (limite = 5) => {
    const response = await fetch(`${API_BASE_URL}/estadisticas/resenas-recientes?limite=${limite}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener reseñas');
    }

    return response.json();
  }
};