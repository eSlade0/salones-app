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
    getDashboardStats: async (meses = 1) => {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard/stats?meses=${meses}`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const message = errorData.error || errorData.message || 'Error desconocido';

            if (response.status === 403) {
                throw new Error(`Acceso denegado (403): ${message}`);
            }
            if (response.status === 401) {
                throw new Error('Sesión expirada o no autorizada (401). Por favor, inicia sesión de nuevo.');
            }
            throw new Error(`Error ${response.status}: ${message}`);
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
            const errorData = await response.json().catch(() => ({}));
            const message = errorData.error || errorData.message || 'Error desconocido';

            if (response.status === 403) {
                throw new Error(`Acceso denegado (403): ${message}`);
            }
            if (response.status === 401) {
                throw new Error('Sesión expirada o no autorizada (401). Por favor, inicia sesión de nuevo.');
            }
            throw new Error(`Error ${response.status}: ${message}`);
        }

        return response.json();
    },

    // Obtener top salones
    getTopSalones: async (limit = 5) => {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard/top-salones?limit=${limit}`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const message = errorData.error || errorData.message || 'Error desconocido';
            throw new Error(`Error ${response.status}: ${message}`);
        }

        return response.json();
    },

    // Exportar dashboard
    exportarDashboardPdf: async (meses = 1) => {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard/exportar?meses=${meses}`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const message = errorData.error || errorData.message || 'Error desconocido';
            throw new Error(`Error ${response.status}: ${message}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Estadisticas_Dashboard_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    }
};
