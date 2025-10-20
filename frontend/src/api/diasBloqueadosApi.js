const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const diasBloqueadosApi = {
  // ===== FUNCIONES PARA PROPIETARIOS =====

  // Crear un día bloqueado
  createDiaBloqueado: async (salonId, fecha, motivo = null) => {
    const response = await fetch(`${API_BASE_URL}/dias-bloqueados/salon/${salonId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ fecha, motivo })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al bloquear el día');
    }

    return response.json();
  },

  // Obtener días bloqueados de un salón específico
  getDiasBloqueadosBySalon: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/dias-bloqueados/salon/${salonId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al obtener días bloqueados');
    }

    return response.json();
  },

  // Obtener días bloqueados de todos los salones del propietario
  getDiasBloqueadosByPropietario: async () => {
    const response = await fetch(`${API_BASE_URL}/dias-bloqueados/propietario`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al obtener días bloqueados');
    }

    return response.json();
  },

  // Eliminar un día bloqueado
  deleteDiaBloqueado: async (diaBloqueadoId) => {
    const response = await fetch(`${API_BASE_URL}/dias-bloqueados/${diaBloqueadoId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al desbloquear el día');
    }

    return response.json();
  },

  // ===== FUNCIONES PÚBLICAS (Para verificar disponibilidad) =====

  // Verificar si una fecha específica está bloqueada
  isFechaBloqueada: async (salonId, fecha) => {
    const response = await fetch(`${API_BASE_URL}/dias-bloqueados/salon/${salonId}/fecha/${fecha}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al verificar disponibilidad');
    }

    return response.json();
  },

  // Obtener fechas bloqueadas en un rango
  getFechasBloqueadasEnRango: async (salonId, fechaInicio, fechaFin) => {
    const params = new URLSearchParams({
      fechaInicio,
      fechaFin
    });

    const response = await fetch(`${API_BASE_URL}/dias-bloqueados/salon/${salonId}/rango?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al obtener fechas bloqueadas');
    }

    return response.json();
  }
};
