const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

/**
 * Helper para obtener headers de autenticación
 */
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

/**
 * ========================================
 * ENDPOINT AUTENTICADO (Usuario)
 * ========================================
 */

/**
 * Enviar pregunta (requiere autenticación)
 */
export const enviarPregunta = async (pregunta) => {
    try {
        const response = await fetch(`${API_BASE_URL}/preguntas-usuarios`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ pregunta })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al enviar la pregunta');
        }

        return data;
    } catch (error) {
        console.error('Error en enviarPregunta:', error);
        throw error;
    }
};

/**
 * ========================================
 * ENDPOINTS ADMIN
 * ========================================
 */

/**
 * Obtener todas las preguntas con filtros (admin)
 */
export const getTodasLasPreguntas = async (filtros = {}) => {
    try {
        const params = new URLSearchParams();

        if (filtros.estado) {
            params.append('estado', filtros.estado);
        }

        const url = `${API_BASE_URL}/preguntas-usuarios${params.toString() ? `?${params.toString()}` : ''}`;

        const response = await fetch(url, {
            headers: getAuthHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al obtener preguntas');
        }

        return data;
    } catch (error) {
        console.error('Error en getTodasLasPreguntas:', error);
        throw error;
    }
};

/**
 * Actualizar estado de pregunta (admin)
 */
export const actualizarEstado = async (id, estado) => {
    try {
        const response = await fetch(`${API_BASE_URL}/preguntas-usuarios/${id}/estado`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ estado })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al actualizar estado');
        }

        return data;
    } catch (error) {
        console.error('Error en actualizarEstado:', error);
        throw error;
    }
};

/**
 * Alternar estado de pregunta (admin)
 */
export const toggleEstado = async (id) => {
    try {
        const response = await fetch(`${API_BASE_URL}/preguntas-usuarios/${id}/toggle`, {
            method: 'PUT',
            headers: getAuthHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al cambiar estado');
        }

        return data;
    } catch (error) {
        console.error('Error en toggleEstado:', error);
        throw error;
    }
};

/**
 * Responder pregunta (admin)
 */
export const responderPregunta = async (id, respuesta) => {
    try {
        const response = await fetch(`${API_BASE_URL}/preguntas-usuarios/${id}/responder`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ respuesta })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al responder pregunta');
        }

        return data;
    } catch (error) {
        console.error('Error en responderPregunta:', error);
        throw error;
    }
};

/**
 * Eliminar pregunta (admin)
 */
export const eliminarPregunta = async (id) => {
    try {
        const response = await fetch(`${API_BASE_URL}/preguntas-usuarios/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al eliminar pregunta');
        }

        return data;
    } catch (error) {
        console.error('Error en eliminarPregunta:', error);
        throw error;
    }
};

/**
 * Obtener estadísticas (admin)
 */
export const getEstadisticas = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/preguntas-usuarios/estadisticas`, {
            headers: getAuthHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error al obtener estadísticas');
        }

        return data;
    } catch (error) {
        console.error('Error en getEstadisticas:', error);
        throw error;
    }
};

// Exportar todo como objeto
export const preguntasUsuariosApi = {
    enviarPregunta,
    getTodasLasPreguntas,
    actualizarEstado,
    toggleEstado,
    responderPregunta,
    eliminarPregunta,
    getEstadisticas
};

export default preguntasUsuariosApi;
