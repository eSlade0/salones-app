const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const salonesApi = {
  // Obtener todos los salones con filtros (público)
  getSalones: async (filtros = {}) => {
    const params = new URLSearchParams();
    
    Object.entries(filtros).forEach(([key, value]) => {
      if (value && value !== '' && value !== 'Todas las localidades') {
        if (Array.isArray(value) && value.length > 0) {
          params.append(key, value.join(','));
        } else if (!Array.isArray(value)) {
          params.append(key, value);
        }
      }
    });

    const response = await fetch(`${API_BASE_URL}/salones?${params}`);
    if (!response.ok) {
      throw new Error('Error al obtener salones');
    }
    return response.json();
  },

  // Obtener un salón específico (público)
  getSalonById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}`);
    if (!response.ok) {
      throw new Error('Error al obtener el salón');
    }
    return response.json();
  },

  // Obtener salones del propietario autenticado
  getSalonesPropietario: async () => {
    const headers = getAuthHeaders();
  console.log('Headers enviados:', headers); // Debug
  
    const response = await fetch(`${API_BASE_URL}/salones/propietario/mis-salones`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener tus salones');
    }
    
    return response.json();
  },

  // Crear nuevo salón
  createSalon: async (salonData) => {
    const response = await fetch(`${API_BASE_URL}/salones`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(salonData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al crear el salón');
    }

    return response.json();
  },

  // Actualizar salón existente
  updateSalon: async (id, salonData) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(salonData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para editar este salón');
      }
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      throw new Error(errorData.error || 'Error al actualizar el salón');
    }

    return response.json();
  },

  // Eliminar salón
  deleteSalon: async (id) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para eliminar este salón');
      }
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      throw new Error(errorData.error || 'Error al eliminar el salón');
    }

    return response.json();
  }
};