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

  // Crear nueva reserva - ✅ CORRECTA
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

  // Obtener mis reservas como cliente - ✅ CORREGIDA
  getReservasCliente: async () => {
    const response = await fetch(`${API_BASE_URL}/reservas/mis-reservas`, {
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

  // Obtener disponibilidad de un salón en una fecha específica - ✅ CORREGIDA
  getDisponibilidadSalon: async (salonId, fecha) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservas/salon/${salonId}/disponibilidad/${fecha}`, {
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

  // NUEVO: Obtener fechas ocupadas de un salón - ✅ CORREGIDA
  getFechasOcupadas: async (salonId, fechaInicio, fechaFin) => {
    const params = new URLSearchParams({
      fechaInicio,
      fechaFin
    });

    const response = await fetch(`${API_BASE_URL}/reservas/salon/${salonId}/fechas-ocupadas?${params}`, {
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

  // Obtener todas las reservas del propietario - ✅ CORREGIDA
  getReservasPropietario: async () => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/reservas`, {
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

  // Obtener una reserva específica por ID - ✅ CORRECTA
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

  // Actualizar estado de una reserva - ✅ CORREGIDA
  updateEstadoReserva: async (id, estado) => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/reservas/${id}/estado`, {
      method: 'PATCH', // Cambiado a PATCH para coincidir con el backend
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

  // Obtener estadísticas de reservas - ✅ CORRECTA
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

  // Obtener reservas próximas - ✅ CORRECTA
  getReservasProximas: async (limite = 5) => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/reservas-proximas?limite=${limite}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al obtener las reservas próximas');
    }

    return response.json();
  },

  // Verificar disponibilidad de un salón (para propietarios) - ✅ CORRECTA
  verificarDisponibilidad: async (salonId, fechaEvento, horaInicio, horaFin) => {
    const params = new URLSearchParams({
      salonId: salonId.toString(),
      fechaEvento,
      horaInicio,
      horaFin
    });

    const response = await fetch(`${API_BASE_URL}/reservas/propietario/verificar-disponibilidad?${params}`, {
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

  // NUEVO: Obtener reservas de un salón en un mes específico - ✅ CORREGIDA
  getReservasSalonMes: async (salonId, año, mes) => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/salon/${salonId}/reservas/${año}/${mes}`, {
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
  },

  // NUEVO: Descargar comprobante PDF - ✅ CORRECTA
  descargarComprobantePDF: async (reservaId) => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/reservas/${reservaId}/comprobante/descargar`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al descargar el comprobante');
      }

      // Obtener el blob del PDF
      const blob = await response.blob();

      // Crear URL temporal y descargar
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Comprobante_Reserva_${reservaId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error('Error al descargar comprobante:', error);
      throw error;
    }
  },

  // NUEVO: Re-enviar comprobante por email - ✅ CORRECTA
  reenviarComprobante: async (reservaId) => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/reservas/${reservaId}/comprobante/reenviar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al re-enviar el comprobante');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error al re-enviar comprobante:', error);
      throw error;
    }
  },

  // 🆕 Aprobar reserva manual (propietarios)
  aprobarReservaManual: async (reservaId) => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/reservas/${reservaId}/aprobar`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al aprobar la reserva');
    }

    return response.json();
  },

  // 🆕 Rechazar reserva manual (propietarios)
  rechazarReservaManual: async (reservaId, motivo = '') => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/reservas/${reservaId}/rechazar`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ motivo })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al rechazar la reserva');
    }

    return response.json();
  },

  // 🆕 Crear reserva manual (SISTEMA HÍBRIDO - propietarios)
  createReservaManual: async (reservaData) => {
    const response = await fetch(`${API_BASE_URL}/reservas/propietario/manual`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(reservaData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al crear la reserva manual');
    }

    return response.json();
  },

  // 🆕 Procesar pago ficticio
  procesarPagoFicticio: async (reservaId) => {
    const response = await fetch(`${API_BASE_URL}/reservas/pago-ficticio/${reservaId}`, {
      method: 'POST',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al procesar el pago');
    }

    return response.json();
  }

};

export const descargarComprobantePDF = reservasApi.descargarComprobantePDF;
export const reenviarComprobante = reservasApi.reenviarComprobante;