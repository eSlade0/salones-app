const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const salonesApi = {
  // Obtener todos los salones con filtros (público)
  getSalones: async (filtros = {}) => {
    const params = new URLSearchParams();

    Object.entries(filtros).forEach(([key, value]) => {
      if (value && value !== '' && value !== 'Todas las localidades') {
        if (Array.isArray(value) && value.length > 0) {
          params.append(key, value.join(','));
        } else if (!Array.isArray(value)) {
          params.append(key, value);
        }
      }
    });

    const url = `${API_BASE_URL}/salones${params.toString() ? `?${params}` : ''}`;
    console.log('🌐 Fetching:', url);

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Error al obtener salones');
    }
    return response.json();
  },

  // Obtener salones por área geográfica (bounds)
  getSalonesByBounds: async (bounds) => {
    const { minLat, maxLat, minLng, maxLng } = bounds;
    const params = new URLSearchParams({
      minLat: minLat.toString(),
      maxLat: maxLat.toString(),
      minLng: minLng.toString(),
      maxLng: maxLng.toString()
    });

    const response = await fetch(`${API_BASE_URL}/salones/by-bounds?${params}`);
    if (!response.ok) {
      throw new Error('Error al obtener salones por ubicación');
    }
    return response.json();
  },

  // Obtener un salón específico (público)
  getSalonById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}`);
    if (!response.ok) {
      throw new Error('Error al obtener el salón');
    }
    return response.json();
  },

  // Obtener salones del propietario autenticado
  getSalonesPropietario: async () => {
    const response = await fetch(`${API_BASE_URL}/salones/propietario/mis-salones`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('No autorizado');
      }
      throw new Error('Error al obtener tus salones');
    }

    return response.json();
  },

  // Crear nuevo salón
  createSalon: async (salonData) => {
    const response = await fetch(`${API_BASE_URL}/salones`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(salonData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al crear el salón');
    }

    return response.json();
  },

  // Actualizar salón existente
  updateSalon: async (id, salonData) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(salonData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para editar este salón');
      }
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      throw new Error(errorData.error || 'Error al actualizar el salón');
    }

    return response.json();
  },

  // Eliminar salón
  deleteSalon: async (id) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para eliminar este salón');
      }
      if (response.status === 404) {
        throw new Error('Salón no encontrado');
      }
      throw new Error(errorData.error || 'Error al eliminar el salón');
    }

    return response.json();
  },

  // Obtener todas las etiquetas disponibles
  getAllEtiquetas: async () => {
    const response = await fetch(`${API_BASE_URL}/salones/etiquetas`);

    if (!response.ok) {
      throw new Error('Error al obtener las etiquetas');
    }

    return response.json();
  },

  // Actualizar etiquetas de un salón
  updateSalonEtiquetas: async (id, etiquetas) => {
    const response = await fetch(`${API_BASE_URL}/salones/${id}/etiquetas`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ etiquetas })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al actualizar etiquetas');
    }

    return response.json();
  },

  // Subir una foto a un salón
  uploadSalonPhoto: async (id, file) => {
    const formData = new FormData();
    formData.append('foto', file);

    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/upload/salones/${id}/foto`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al subir la foto');
    }

    return response.json();
  },

  // Subir múltiples fotos a un salón
  uploadMultipleSalonPhotos: async (id, files) => {
    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('fotos', file);
    });

    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/upload/salones/${id}/fotos`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al subir las fotos');
    }

    return response.json();
  },

  // Eliminar foto de un salón
  deleteSalonPhoto: async (salonId, fotoId) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/fotos/${fotoId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al eliminar la foto');
    }

    return response.json();
  },

  // Marcar foto como principal
  updateFotoPrincipal: async (salonId, fotoId) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/fotos/${fotoId}/principal`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al actualizar foto principal');
    }

    return response.json();
  },

  // Actualizar descuento de un salón
  updateDescuento: async (salonId, descuentoData) => {
    const response = await fetch(`${API_BASE_URL}/salones/${salonId}/descuento`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(descuentoData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 403) {
        throw new Error('No tienes permisos para modificar este salón');
      }
      throw new Error(errorData.error || 'Error al actualizar el descuento');
    }

    return response.json();
  },

  // Obtener ubicaciones activas (departamentos y localidades con salones aprobados)
  getUbicacionesActivas: async () => {
    const response = await fetch(`${API_BASE_URL}/salones/ubicaciones-activas`);
    if (!response.ok) {
      throw new Error('Error al obtener ubicaciones activas');
    }
    return response.json();
  }
};