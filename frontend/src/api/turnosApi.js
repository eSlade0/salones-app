// frontend/src/api/turnosApi.js
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const turnosApi = {
  // ===== FUNCIONES PÚBLICAS =====
  
  // Obtener todos los turnos de un salón
  getTurnosBySalon: async (salonId) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/turnos`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      throw new Error('Error al obtener los turnos');
    }

    return response.json();
  },

  // Obtener turnos disponibles para una fecha específica
  getTurnosDisponiblesPorFecha: async (salonId, fecha) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/turnos/disponibilidad/${fecha}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      throw new Error('Error al obtener disponibilidad de turnos');
    }

    return response.json();
  },

  // ===== FUNCIONES PARA PROPIETARIOS =====

  // Crear un nuevo turno
  createTurno: async (salonId, turnoData) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/turnos`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(turnoData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al crear el turno');
    }

    return response.json();
  },

  // Actualizar un turno existente
  updateTurno: async (salonId, turnoId, turnoData) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/turnos/${turnoId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(turnoData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al actualizar el turno');
    }

    return response.json();
  },

  // Eliminar un turno
  deleteTurno: async (salonId, turnoId) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/turnos/${turnoId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al eliminar el turno');
    }

    return response.json();
  }
};