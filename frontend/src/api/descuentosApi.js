const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
};

export const descuentosApi = {
    // Obtener descuentos activos de un salón (público)
    getDescuentosBySalon: async (salonId) => {
        const response = await fetch(`${API_BASE_URL}/salones/${salonId}/descuentos`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            throw new Error('Error al obtener los descuentos');
        }

        return response.json();
    },

    // Obtener todos los descuentos (para propietario)
    getAllDescuentosBySalon: async (salonId) => {
        const response = await fetch(`${API_BASE_URL}/salones/${salonId}/descuentos/all`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Error al obtener los descuentos');
        }

        return response.json();
    },

    // Crear descuento
    createDescuento: async (salonId, data) => {
        const response = await fetch(`${API_BASE_URL}/salones/${salonId}/descuentos`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error al crear el descuento');
        }

        return response.json();
    },

    // Actualizar descuento
    updateDescuento: async (salonId, descuentoId, data) => {
        const response = await fetch(`${API_BASE_URL}/salones/${salonId}/descuentos/${descuentoId}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error al actualizar el descuento');
        }

        return response.json();
    },

    // Eliminar descuento
    deleteDescuento: async (salonId, descuentoId) => {
        const response = await fetch(`${API_BASE_URL}/salones/${salonId}/descuentos/${descuentoId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error al eliminar el descuento');
        }

        return response.json();
    }
};
