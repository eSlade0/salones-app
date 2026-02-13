const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
};

export const reportesApi = {
    crearReporte: async (reporteData) => {
        const response = await fetch(`${API_BASE_URL}/reportes`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(reporteData)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Error al crear el reporte');
        }

        return response.json();
    },

    obtenerReportes: async () => {
        const response = await fetch(`${API_BASE_URL}/reportes`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error('Error al obtener reportes');
        }

        return response.json();
    },

    resolverReporte: async (id, resolucionData) => {
        const response = await fetch(`${API_BASE_URL}/reportes/${id}/resolver`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(resolucionData)
        });

        if (!response.ok) {
            throw new Error('Error al resolver reporte');
        }

        return response.json();
    }
};
