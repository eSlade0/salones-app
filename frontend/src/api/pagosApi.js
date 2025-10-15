const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Helper para headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const pagosApi = {
  /**
   * Crear preferencia de pago en Mercado Pago
   */
  crearPreferenciaPago: async (reservaId, tipoPago) => {
    const response = await fetch(`${API_BASE_URL}/pagos/crear-preferencia`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reservaId, tipoPago })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al crear preferencia de pago');
    }

    return response.json();
  },

  /**
   * Obtener opciones de pago disponibles para una reserva
   */
  obtenerOpcionesPago: async (reservaId) => {
    const response = await fetch(`${API_BASE_URL}/pagos/opciones/${reservaId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al obtener opciones de pago');
    }

    return response.json();
  },

  /**
   * Obtener historial de pagos de una reserva
   */
  obtenerPagosReserva: async (reservaId) => {
    const response = await fetch(`${API_BASE_URL}/pagos/historial/${reservaId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al obtener historial de pagos');
    }

    return response.json();
  },

  /**
   * Verificar pagos expirados (para cron jobs o administradores)
   */
  verificarPagosExpirados: async () => {
    const response = await fetch(`${API_BASE_URL}/pagos/verificar-expirados`, {
      method: 'POST',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al verificar pagos expirados');
    }

    return response.json();
  },

  /**
   * Procesar notificación de webhook (para uso interno)
   */
  procesarWebhook: async (webhookData) => {
    const response = await fetch(`${API_BASE_URL}/pagos/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(webhookData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al procesar webhook');
    }

    return response.json();
  },

  /**
   * Obtener public key de Mercado Pago
   */
  obtenerPublicKey: () => {
    const isDev = import.meta.env.MODE === 'development';
    return isDev 
      ? import.meta.env.VITE_MP_PUBLIC_KEY_TEST 
      : import.meta.env.VITE_MP_PUBLIC_KEY_PROD;
  }
};