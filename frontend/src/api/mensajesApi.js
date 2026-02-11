const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const mensajesApi = {
  // Iniciar una nueva conversación (cliente envía mensaje inicial)
  iniciarConversacion: async (salonId, mensaje) => {
    const response = await fetch(`${API_BASE_URL}/mensajes/iniciar`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        salon_id: salonId,
        mensaje: mensaje
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 400) {
        throw new Error(errorData.error || 'Datos inválidos');
      }
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      if (response.status === 401) {
        throw new Error('Debes iniciar sesión para enviar mensajes');
      }
      throw new Error(errorData.error || 'Error al iniciar conversación');
    }

    return response.json();
  },

  // Enviar un mensaje (con soporte para imágenes)
  enviarMensaje: async (conversacionId, mensaje, tipo = 'texto', archivo = null) => {
    const token = localStorage.getItem('token');

    // Si hay archivo, usar FormData
    if (archivo) {
      const formData = new FormData();
      formData.append('conversacion_id', conversacionId);
      if (mensaje) {
        formData.append('mensaje', mensaje);
      }
      formData.append('imagen', archivo);

      const response = await fetch(`${API_BASE_URL}/mensajes/enviar`, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` })
          // No incluir Content-Type para FormData, el navegador lo hace automáticamente
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 400) {
          throw new Error(errorData.error || 'Datos inválidos');
        }
        if (response.status === 403) {
          throw new Error('No tienes permisos para esta conversación');
        }
        throw new Error(errorData.error || 'Error al enviar mensaje');
      }

      return response.json();
    }

    // Si no hay archivo, usar JSON normal
    const response = await fetch(`${API_BASE_URL}/mensajes/enviar`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        conversacion_id: conversacionId,
        mensaje: mensaje,
        tipo: tipo
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 400) {
        throw new Error(errorData.error || 'Datos inválidos');
      }
      if (response.status === 403) {
        throw new Error('No tienes permisos para esta conversación');
      }
      throw new Error(errorData.error || 'Error al enviar mensaje');
    }

    return response.json();
  },

  // Obtener conversaciones del propietario
  obtenerConversacionesPropietario: async () => {
    const response = await fetch(`${API_BASE_URL}/mensajes/propietario/conversaciones`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener conversaciones');
    }

    return response.json();
  },

  // Obtener conversaciones del cliente
  obtenerConversacionesCliente: async () => {
    const response = await fetch(`${API_BASE_URL}/mensajes/cliente/conversaciones`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener conversaciones');
    }

    return response.json();
  },

  // Obtener mensajes de una conversación
  obtenerMensajes: async (conversacionId) => {
    const response = await fetch(`${API_BASE_URL}/mensajes/conversacion/${conversacionId}/mensajes`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('No tienes permisos para esta conversación');
      }
      throw new Error('Error al obtener mensajes');
    }

    return response.json();
  },

  // Toggle destacar conversación (solo propietario)
  toggleDestacar: async (conversacionId) => {
    const response = await fetch(`${API_BASE_URL}/mensajes/conversacion/${conversacionId}/destacar`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
        throw new Error('Conversación no encontrada');
      }
      throw new Error(errorData.error || 'Error al destacar conversación');
    }

    return response.json();
  },

  // Archivar conversación
  archivarConversacion: async (conversacionId) => {
    const response = await fetch(`${API_BASE_URL}/mensajes/conversacion/${conversacionId}/archivar`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
        throw new Error('Conversación no encontrada');
      }
      throw new Error(errorData.error || 'Error al archivar conversación');
    }

    return response.json();
  },

  // Marcar conversación como leída
  marcarComoLeido: async (conversacionId) => {
    const response = await fetch(`${API_BASE_URL}/mensajes/conversacion/${conversacionId}/leido`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al marcar como leído');
    }

    return response.json();
  }
};

