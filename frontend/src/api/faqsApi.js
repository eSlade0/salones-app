const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
};

export const faqsApi = {
    /**
     * ========================================
     * ENDPOINTS PÚBLICOS
     * ========================================
     */

    // Obtener todas las FAQs activas para la página pública
    getFaqsPublicas: async () => {
        const response = await fetch(`${API_BASE_URL}/faqs/publicas`);

        if (!response.ok) {
            throw new Error('Error al obtener las preguntas frecuentes');
        }

        return response.json();
    },

    // Obtener FAQ por ID
    getFaqPorId: async (id) => {
        const response = await fetch(`${API_BASE_URL}/faqs/${id}`);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Pregunta frecuente no encontrada');
            }
            throw new Error('Error al obtener la pregunta frecuente');
        }

        return response.json();
    },

    /**
     * ========================================
     * ENDPOINTS ADMIN
     * ========================================
     */

    // Obtener todas las FAQs (incluyendo inactivas) - Solo Admin
    getAllFaqs: async (filtros = {}) => {
        const params = new URLSearchParams();

        if (filtros.categoria) {
            params.append('categoria', filtros.categoria);
        }

        if (filtros.activa !== undefined) {
            params.append('activa', filtros.activa);
        }

        const url = `${API_BASE_URL}/faqs${params.toString() ? `?${params}` : ''}`;

        const response = await fetch(url, {
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                throw new Error('No tienes permisos para acceder a esta función');
            }
            throw new Error('Error al obtener las preguntas frecuentes');
        }

        return response.json();
    },

    // Crear nueva FAQ - Solo Admin
    crearFaq: async (faqData) => {
        const response = await fetch(`${API_BASE_URL}/faqs`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(faqData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            if (response.status === 401 || response.status === 403) {
                throw new Error('No tienes permisos para crear preguntas frecuentes');
            }
            if (response.status === 400) {
                throw new Error(errorData.message || 'Datos inválidos');
            }
            throw new Error(errorData.message || 'Error al crear la pregunta frecuente');
        }

        return response.json();
    },

    // Actualizar FAQ existente - Solo Admin
    actualizarFaq: async (id, faqData) => {
        const response = await fetch(`${API_BASE_URL}/faqs/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(faqData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            if (response.status === 401 || response.status === 403) {
                throw new Error('No tienes permisos para editar preguntas frecuentes');
            }
            if (response.status === 404) {
                throw new Error('Pregunta frecuente no encontrada');
            }
            if (response.status === 400) {
                throw new Error(errorData.message || 'Datos inválidos');
            }
            throw new Error(errorData.message || 'Error al actualizar la pregunta frecuente');
        }

        return response.json();
    },

    // Eliminar FAQ - Solo Admin
    eliminarFaq: async (id, permanente = false) => {
        const url = permanente
            ? `${API_BASE_URL}/faqs/${id}?permanente=true`
            : `${API_BASE_URL}/faqs/${id}`;

        const response = await fetch(url, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            const errorData = await response.json();
            if (response.status === 401 || response.status === 403) {
                throw new Error('No tienes permisos para eliminar preguntas frecuentes');
            }
            if (response.status === 404) {
                throw new Error('Pregunta frecuente no encontrada');
            }
            throw new Error(errorData.message || 'Error al eliminar la pregunta frecuente');
        }

        return response.json();
    },

    // Activar/Desactivar FAQ - Solo Admin
    toggleFaqActiva: async (id) => {
        const response = await fetch(`${API_BASE_URL}/faqs/${id}/toggle`, {
            method: 'PUT',
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            const errorData = await response.json();
            if (response.status === 401 || response.status === 403) {
                throw new Error('No tienes permisos para modificar preguntas frecuentes');
            }
            if (response.status === 404) {
                throw new Error('Pregunta frecuente no encontrada');
            }
            throw new Error(errorData.message || 'Error al cambiar el estado de la FAQ');
        }

        return response.json();
    },

    // Reordenar FAQs - Solo Admin
    reordenarFaqs: async (ordenes) => {
        const response = await fetch(`${API_BASE_URL}/faqs/reordenar`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ ordenes })
        });

        if (!response.ok) {
            const errorData = await response.json();
            if (response.status === 401 || response.status === 403) {
                throw new Error('No tienes permisos para reordenar preguntas frecuentes');
            }
            if (response.status === 400) {
                throw new Error(errorData.message || 'Datos inválidos para reordenar');
            }
            throw new Error(errorData.message || 'Error al reordenar las preguntas frecuentes');
        }

        return response.json();
    }
};
