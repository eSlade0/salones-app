const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const resenasApi = {
  // ===== RUTAS PÚBLICAS =====

  // Obtener reseñas de un salón
  getResenasBySalon: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/resenas/salon/${salonId}`, {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error('Error al obtener las reseñas');
    }

    return response.json();
  },

  // Obtener estadísticas de reseñas de un salón
  getEstadisticasResenas: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/resenas/salon/${salonId}/estadisticas`, {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error('Error al obtener las estadísticas de reseñas');
    }

    return response.json();
  },

  // ===== RUTAS PROTEGIDAS =====

  // Crear nueva reseña
  createResena: async (resenaData) => {
    const response = await fetch(`${API_BASE_URL}/resenas`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(resenaData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('Solo puedes reseñar salones donde hayas completado una reserva');
      }
      if (response.status === 409) {
        throw new Error('Ya has reseñado este salón');
      }
      if (response.status === 400) {
        throw new Error(errorData.error || 'Datos de reseña inválidos');
      }
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      if (response.status === 401) {
        throw new Error('Debes iniciar sesión para reseñar');
      }
      throw new Error(errorData.error || 'Error al crear la reseña');
    }

    return response.json();
  },

  // Obtener reseña del usuario para un salón
  getResenaUsuario: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/resenas/usuario/${salonId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null; // El usuario no ha reseñado este salón
      }
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener tu reseña');
    }

    return response.json();
  },

  // Obtener las reseñas hechas por el usuario
  getMisResenas: async () => {
    const response = await fetch(`${API_BASE_URL}/resenas/mis-resenas`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener tus reseñas');
    }

    return response.json();
  },

  // Actualizar reseña
  updateResena: async (resenaId, resenaData) => {
    const response = await fetch(`${API_BASE_URL}/resenas/${resenaId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(resenaData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para editar esta reseña');
      }
      if (response.status === 404) {
        throw new Error('Reseña no encontrada');
      }
      if (response.status === 400) {
        throw new Error(errorData.error || 'Datos de reseña inválidos');
      }
      throw new Error(errorData.error || 'Error al actualizar la reseña');
    }

    return response.json();
  },

  // Eliminar reseña
  deleteResena: async (resenaId) => {
    const response = await fetch(`${API_BASE_URL}/resenas/${resenaId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para eliminar esta reseña');
      }
      if (response.status === 404) {
        throw new Error('Reseña no encontrada');
      }
      throw new Error(errorData.error || 'Error al eliminar la reseña');
    }

    return response.json();
  },

  // Verificar si el usuario puede reseñar un salón
  checkPuedeResenar: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/resenas/check/${salonId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        return {
          puedeResenar: false,
          tieneReservaCompletada: false,
          yaReseno: false
        };
      }
      throw new Error('Error al verificar permisos de reseña');
    }

    return response.json();
  }
};