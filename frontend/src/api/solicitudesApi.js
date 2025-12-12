// frontend/src/api/solicitudesApi.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

const solicitudesApi = {
  // Obtener todas las solicitudes con filtros opcionales
  async obtenerSolicitudes(estado = 'todas') {
    try {
      const params = new URLSearchParams({ estado });
      const response = await fetch(`${API_URL}/admin/solicitudes?${params}`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener solicitudes:', error);
      throw error;
    }
  },

  // Obtener estadísticas de solicitudes
  async obtenerEstadisticas() {
    try {
      const response = await fetch(`${API_URL}/admin/solicitudes/estadisticas`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw error;
    }
  },

  // Aprobar un salón
  async aprobarSalon(salonId) {
    try {
      const response = await fetch(`${API_URL}/admin/solicitudes/${salonId}/aprobar`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: JSON.stringify({})
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al aprobar salón:', error);
      throw error;
    }
  },

  // Rechazar un salón
  async rechazarSalon(salonId, motivo) {
    try {
      const response = await fetch(`${API_URL}/admin/solicitudes/${salonId}/rechazar`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: JSON.stringify({ motivo })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al rechazar salón:', error);
      throw error;
    }
  },

  // Solicitar cambios
  async solicitarCambios(salonId, cambiosRequeridos) {
    try {
      const response = await fetch(`${API_URL}/admin/solicitudes/${salonId}/solicitar-cambios`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: JSON.stringify({ cambiosRequeridos })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al solicitar cambios:', error);
      throw error;
    }
  },

  // Marcar como en revisión
  async marcarEnRevision(salonId) {
    try {
      const response = await fetch(`${API_URL}/admin/solicitudes/${salonId}/en-revision`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: JSON.stringify({})
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al marcar en revisión:', error);
      throw error;
    }
  },

  // Obtener historial de un salón
  async obtenerHistorial(salonId) {
    try {
      const response = await fetch(`${API_URL}/admin/solicitudes/${salonId}/historial`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener historial:', error);
      throw error;
    }
  }
};

export default solicitudesApi;