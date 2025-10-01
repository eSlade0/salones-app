const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const reservasApi = {
  // ===== FUNCIONES PARA CLIENTES =====
  
  // Crear nueva reserva
  createReserva: async (reservaData) => {
    const response = await fetch(`${API_BASE_URL}/reservas`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(reservaData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 400) {
        throw new Error(errorData.error || 'Datos de reserva inválidos');
      }
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      if (response.status === 409) {
        throw new Error('El salón no está disponible en el horario seleccionado');
      }
      if (response.status === 401) {
        throw new Error('Debes iniciar sesión para hacer una reserva');
      }
      throw new Error(errorData.error || 'Error al crear la reserva');
    }

    return response.json();
  },

  // Obtener mis reservas como cliente
  getReservasCliente: async () => {
    const response = await fetch(`${API_BASE_URL}/reservas/cliente/mis-reservas`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener las reservas');
    }

    return response.json();
  },

  // Obtener disponibilidad de un salón en una fecha específica
  getDisponibilidadSalon: async (salonId, fecha) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservas/disponibilidad/${salonId}/${fecha}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        let errorMessage = 'Error al obtener disponibilidad';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // Si no se puede parsear el JSON, usar el mensaje por defecto
        }
        
        if (response.status === 400) {
          throw new Error('Fecha inválida');
        }
        if (response.status === 401) {
          throw new Error('No autorizado - inicia sesión');
        }
        
        throw new Error(errorMessage);
      }

      return response.json();
    } catch (error) {
      console.error('Error en getDisponibilidadSalon:', error);
      throw error;
    }
  },

  // NUEVO: Obtener fechas ocupadas de un salón
  getFechasOcupadas: async (salonId, fechaInicio, fechaFin) => {
    const params = new URLSearchParams({
      fechaInicio,
      fechaFin
    });

    const response = await fetch(`${API_BASE_URL}/reservas/fechas-ocupadas/${salonId}?${params}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al obtener fechas ocupadas');
    }

    return response.json();
  },

  // ===== FUNCIONES PARA PROPIETARIOS =====

  // Obtener todas las reservas del propietario
  getReservasPropietario: async () => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/mis-reservas`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener las reservas');
    }
    
    return response.json();
  },

  // Obtener una reserva específica por ID
  getReservaById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/reservas/${id}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Reserva no encontrada');
      }
      if (response.status === 403) {
        throw new Error('No tienes permisos para ver esta reserva');
      }
      throw new Error('Error al obtener la reserva');
    }

    return response.json();
  },

  // Actualizar estado de una reserva
  updateEstadoReserva: async (id, estado) => {
    const response = await fetch(`${API_BASE_URL}/reservas/${id}/estado`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ estado })
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para modificar esta reserva');
      }
      if (response.status === 404) {
        throw new Error('Reserva no encontrada');
      }
      if (response.status === 400) {
        throw new Error(errorData.error || 'Estado inválido');
      }
      throw new Error(errorData.error || 'Error al actualizar la reserva');
    }

    return response.json();
  },

  // Obtener estadísticas de reservas
  getEstadisticasReservas: async () => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/estadisticas`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener las estadísticas');
    }

    return response.json();
  },

  // Obtener reservas próximas
  getReservasProximas: async (limite = 5) => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/proximas?limite=${limite}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener las reservas próximas');
    }

    return response.json();
  },

  // Verificar disponibilidad de un salón (para propietarios)
  verificarDisponibilidad: async (salonId, fechaEvento, horaInicio, horaFin) => {
    const params = new URLSearchParams({
      salonId: salonId.toString(),
      fechaEvento,
      horaInicio,
      horaFin
    });

    const response = await fetch(`${API_BASE_URL}/reservas/verificar-disponibilidad?${params}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para verificar este salón');
      }
      throw new Error(errorData.error || 'Error al verificar disponibilidad');
    }

    return response.json();
  },

  // NUEVO: Obtener reservas de un salón en un mes específico
  getReservasSalonMes: async (salonId, año, mes) => {
    const response = await fetch(`${API_BASE_URL}/reservas/salon/${salonId}/mes/${año}/${mes}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para ver este salón');
      }
      throw new Error(errorData.error || 'Error al obtener reservas del mes');
    }

    return response.json();
  }
};