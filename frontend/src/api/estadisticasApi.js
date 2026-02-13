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
  getEstadisticasDashboard: async (salonId = null, periodo = '6meses') => {
    let url = `${API_BASE_URL}/estadisticas?periodo=${periodo}`;
    if (salonId) url += `&salonId=${salonId}`;

    const response = await fetch(url, {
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

  // Exportar reporte PDF
  exportarReportePdf: async (salonId = null, periodo = '6meses') => {
    let url = `${API_BASE_URL}/estadisticas/pdf?periodo=${periodo}`;
    if (salonId) url += `&salonId=${salonId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al generar el PDF');
    }

    // Convertir respuesta a Blob para descargar
    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `Reporte_Estadisticas_${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  },

  // Obtener solo métricas principales (más rápido)
  getMetricasPrincipales: async (salonId = null, periodo = '6meses') => {
    let url = `${API_BASE_URL}/estadisticas/metricas?periodo=${periodo}`;
    if (salonId) url += `&salonId=${salonId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener las métricas');
    }

    return response.json();
  },

  // Obtener reservas por mes
  getReservasPorMes: async (periodo = '6meses', salonId = null) => {
    let url = `${API_BASE_URL}/estadisticas/reservas-por-mes?periodo=${periodo}`;
    if (salonId) url += `&salonId=${salonId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener reservas por mes');
    }

    return response.json();
  },

  // Obtener reseñas recientes
  getResenasRecientes: async (limite = 5, salonId = null) => {
    const url = `${API_BASE_URL}/estadisticas/resenas-recientes?limite=${limite}${salonId ? `&salonId=${salonId}` : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener reseñas');
    }

    return response.json();
  }
};