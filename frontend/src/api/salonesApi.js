const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const salonesApi = {
  // Obtener todos los salones con filtros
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

  // Obtener un salón específico
  getSalonById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}`);
    if (!response.ok) {
      throw new Error('Error al obtener el salón');
    }
    return response.json();
  }
};