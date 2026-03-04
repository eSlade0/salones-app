// src/api/usuariosApi.js
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const usuariosApi = {
  // Obtener lista de usuarios con filtros y paginación
  getUsuarios: async (filtros = {}) => {
    const params = new URLSearchParams();

    if (filtros.search) params.append('search', filtros.search);
    if (filtros.tipo && filtros.tipo !== 'todos') params.append('tipo', filtros.tipo);
    if (filtros.estado && filtros.estado !== 'todos') params.append('estado', filtros.estado);
    if (filtros.page) params.append('page', filtros.page);

    params.append('_t', new Date().getTime());

    const response = await fetch(`${API_BASE_URL}/admin/usuarios?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      cache: 'no-store'
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('No tienes permiso para acceder a esta sección');
      }
      throw new Error('Error al obtener usuarios');
    }

    return response.json();
  },

  // Exportar usuarios a PDF
  exportarUsuarios: async (filtros = {}) => {
    const params = new URLSearchParams();

    if (filtros.search) params.append('search', filtros.search);
    if (filtros.tipo && filtros.tipo !== 'todos') params.append('tipo', filtros.tipo);
    if (filtros.estado && filtros.estado !== 'todos') params.append('estado', filtros.estado);

    params.append('_t', new Date().getTime());

    const response = await fetch(`${API_BASE_URL}/admin/usuarios/exportar?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      cache: 'no-store'
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('No tienes permiso para acceder a esta sección');
      }
      throw new Error('Error al exportar usuarios');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Usuarios_${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Obtener estadísticas generales
  getEstadisticas: async () => {
    const params = new URLSearchParams();
    params.append('_t', new Date().getTime());

    const response = await fetch(`${API_BASE_URL}/admin/usuarios/estadisticas?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error('Error al obtener estadísticas');
    }

    return response.json();
  },

  // Obtener usuario específico
  getUsuarioById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios/${id}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      throw new Error('Error al obtener usuario');
    }

    return response.json();
  },

  // Cambiar estado del usuario
  toggleUserStatus: async (id, estado) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ estado })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al actualizar estado');
    }

    return response.json();
  },

  // Eliminar usuario (soft delete)
  deleteUsuario: async (id) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al eliminar usuario');
    }

    return response.json();
  }
  ,

  // Obtener salones para administrador
  getSalones: async (filtros = {}) => {
    const params = new URLSearchParams();

    if (filtros.busqueda) params.append('busqueda', filtros.busqueda);
    if (filtros.estado && filtros.estado !== 'Todos') params.append('estado', filtros.estado);
    if (filtros.propietario && filtros.propietario !== 'Todos') params.append('propietario', filtros.propietario);
    if (filtros.capacidad && filtros.capacidad !== 'Todos') params.append('capacidad', filtros.capacidad);

    const response = await fetch(`${API_BASE_URL}/admin/salones?${params}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('No tienes permiso para acceder a esta sección');
      }
      throw new Error('Error al obtener salones');
    }

    return response.json();
  },

  // Exportar salones a PDF
  exportarSalones: async (filtros = {}) => {
    const params = new URLSearchParams();

    if (filtros.busqueda) params.append('busqueda', filtros.busqueda);
    if (filtros.estado && filtros.estado !== 'Todos') params.append('estado', filtros.estado);
    if (filtros.propietario && filtros.propietario !== 'Todos') params.append('propietario', filtros.propietario);
    if (filtros.capacidad && filtros.capacidad !== 'Todos') params.append('capacidad', filtros.capacidad);

    params.append('_t', new Date().getTime());

    const response = await fetch(`${API_BASE_URL}/admin/salones/exportar?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      cache: 'no-store'
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('No tienes permiso para acceder a esta sección');
      }
      throw new Error('Error al exportar salones');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Salones_${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Cambiar estado del salón
  toggleSalonStatus: async (id, estado) => {
    const response = await fetch(`${API_BASE_URL}/admin/salones/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ estado })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al actualizar el estado del salón');
    }

    return response.json();
  },

  // Eliminar salón permanentemente
  deleteSalon: async (id) => {
    const response = await fetch(`${API_BASE_URL}/admin/salones/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al eliminar el salón');
    }

    return response.json();
  },

  // Cambiar rol de usuario (1=admin,2=propietario,3=cliente)
  changeRole: async (id, rol) => {
    const response = await fetch(`${API_BASE_URL}/admin/usuarios/${id}/role`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ rol })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al cambiar rol');
    }

    return response.json();
  },

  // Buscar usuarios por nombre o email (para propietarios en reservas manuales)
  buscarUsuarios: async (query) => {
    const response = await fetch(`${API_BASE_URL}/usuarios/buscar?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al buscar usuarios');
    }

    return response.json();
  },

  // Actualizar perfil de usuario
  actualizarPerfil: async (data) => {
    const response = await fetch(`${API_BASE_URL}/usuarios/perfil`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al actualizar perfil');
    }

    return response.json();
  },

  // Actualizar notificaciones
  actualizarNotificaciones: async (data) => {
    const response = await fetch(`${API_BASE_URL}/usuarios/notificaciones`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al actualizar notificaciones');
    }

    return response.json();
  }
};

