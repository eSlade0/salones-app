const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const getAuthToken = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const serviciosApi = {
  getAll: async () => {
    try {
      const response = await fetch(`${API_URL}/api/servicios`);
      
      if (!response.ok) {
        throw new Error('Error al obtener servicios');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener servicios:', error);
      throw error;
    }
  },

  getBySalon: async (salonId) => {
    try {
      const response = await fetch(`${API_URL}/api/servicios/salon/${salonId}`);
      
      if (!response.ok) {
        throw new Error('Error al obtener servicios del salón');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener servicios del salón:', error);
      throw error;
    }
  },

  updateSalonServicios: async (salonId, servicios) => {
    try {
      const response = await fetch(`${API_URL}/api/servicios/salon/${salonId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthToken()
        },
        body: JSON.stringify({ servicios })
      });
      
      if (!response.ok) {
        throw new Error('Error al actualizar servicios');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al actualizar servicios:', error);
      throw error;
    }
  }
};