// src/api/adminApi.js
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
};

export const adminApi = {
    // Obtener estadísticas del dashboard del administrador
    getDashboardStats: async () => {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard/stats`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            if (response.status === 403) {
                throw new Error('No tienes permiso para acceder a esta sección');
            }
            throw new Error('Error al obtener estadísticas del dashboard');
        }

        return response.json();
    },

    // Obtener tendencia de reservas por período
    getTendenciaReservas: async (meses = 6) => {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard/tendencia-reservas?meses=${meses}`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            if (response.status === 403) {
                throw new Error('No tienes permiso para acceder a esta sección');
            }
            throw new Error('Error al obtener tendencia de reservas');
        }

        return response.json();
    }
};
