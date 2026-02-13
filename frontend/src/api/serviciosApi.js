const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const buildUrl = (path) => {
  // Asegurar que path comience con /
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  if (API_URL.endsWith('/api')) {
    // Si API_URL ya tiene /api, y path empieza con /api, quitarlo del path para evitar duplicado
    if (cleanPath.startsWith('/api')) {
      return `${API_URL}${cleanPath.substring(4)}`;
    }
    return `${API_URL}${cleanPath}`;
  }

  // Si API_URL NO tiene /api, concatenarlo
  return `${API_URL}${cleanPath}`;
};

const getAuthToken = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const serviciosApi = {
  getAll: async () => {
    try {
      const response = await fetch(buildUrl('/api/servicios'));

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
      const response = await fetch(buildUrl(`/api/servicios/salon/${salonId}`));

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
      const response = await fetch(buildUrl(`/api/servicios/salon/${salonId}`), {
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