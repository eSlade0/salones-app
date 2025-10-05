const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const favoritosApi = {
  // Obtener mis favoritos
  getFavoritos: async () => {
    const response = await fetch(`${API_BASE_URL}/favoritos/mis-favoritos`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener los favoritos');
    }

    return response.json();
  },

  // Agregar a favoritos
  addFavorito: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/favoritos`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ salon_id: salonId })
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      if (response.status === 409) {
        throw new Error('Este salón ya está en tus favoritos');
      }
      if (response.status === 401) {
        throw new Error('Debes iniciar sesión para agregar favoritos');
      }
      throw new Error(errorData.error || 'Error al agregar a favoritos');
    }

    return response.json();
  },

  // Eliminar de favoritos
  removeFavorito: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/favoritos/${salonId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
        throw new Error('Favorito no encontrado');
      }
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error(errorData.error || 'Error al eliminar favorito');
    }

    return response.json();
  },

  // Verificar si un salón está en favoritos
  checkFavorito: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/favoritos/check/${salonId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Si no está autenticado, retornar false en lugar de error
        return { esFavorito: false };
      }
      throw new Error('Error al verificar favorito');
    }

    return response.json();
  },

  // Toggle favorito (agregar o quitar)
  toggleFavorito: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/favoritos/toggle`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ salon_id: salonId })
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      if (response.status === 401) {
        throw new Error('Debes iniciar sesión para usar favoritos');
      }
      throw new Error(errorData.error || 'Error al actualizar favorito');
    }

    return response.json();
  }
};