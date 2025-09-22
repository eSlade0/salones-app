import { useState, useEffect } from 'react';
import { salonesApi } from '../api/salonesApi';

export const useSalonesPropietario = () => {
  const [salones, setSalones] = useState([]);
  const [etiquetas, setEtiquetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingEtiquetas, setLoadingEtiquetas] = useState(false);
  const [error, setError] = useState(null);

  // Cargar salones del propietario
  const cargarSalones = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await salonesApi.getSalonesPropietario();
      setSalones(data);
    } catch (err) {
      setError(err.message);
      console.error('Error al cargar salones del propietario:', err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar todas las etiquetas disponibles
  const cargarEtiquetas = async () => {
    try {
      setLoadingEtiquetas(true);
      const data = await salonesApi.getAllEtiquetas();
      setEtiquetas(data);
    } catch (err) {
      console.error('Error al cargar etiquetas:', err);
    } finally {
      setLoadingEtiquetas(false);
    }
  };

  // Crear nuevo salón
  const crearSalon = async (salonData) => {
    try {
      setError(null);
      const nuevoSalon = await salonesApi.createSalon(salonData);
      setSalones(prev => [nuevoSalon, ...prev]);
      return { success: true, salon: nuevoSalon };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Actualizar salón existente
  const actualizarSalon = async (id, salonData) => {
    try {
      setError(null);
      const salonActualizado = await salonesApi.updateSalon(id, salonData);
      setSalones(prev => 
        prev.map(salon => 
          salon.id === id ? salonActualizado : salon
        )
      );
      return { success: true, salon: salonActualizado };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Eliminar salón
  const eliminarSalon = async (id) => {
    try {
      setError(null);
      await salonesApi.deleteSalon(id);
      setSalones(prev => prev.filter(salon => salon.id !== id));
      return { success: true };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Actualizar etiquetas de un salón
  const actualizarEtiquetasSalon = async (salonId, etiquetasIds) => {
    try {
      setError(null);
      await salonesApi.updateSalonEtiquetas(salonId, etiquetasIds);
      
      // Actualizar el salón en el estado local
      setSalones(prev => 
        prev.map(salon => {
          if (salon.id === salonId) {
            const etiquetasCompletas = etiquetas.filter(etiqueta => 
              etiquetasIds.includes(etiqueta.etiqueta_id)
            );
            return { ...salon, etiquetas: etiquetasCompletas };
          }
          return salon;
        })
      );
      
      return { success: true };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Subir foto a un salón
  const subirFotoSalon = async (salonId, file) => {
    try {
      setError(null);
      const resultado = await salonesApi.uploadSalonPhoto(salonId, file);
      
      // Actualizar el salón con la nueva foto
      setSalones(prev => 
        prev.map(salon => {
          if (salon.id === salonId) {
            const fotosActualizadas = salon.fotos ? [...salon.fotos, resultado.foto] : [resultado.foto];
            return { ...salon, fotos: fotosActualizadas };
          }
          return salon;
        })
      );
      
      return { success: true, foto: resultado.foto };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Subir múltiples fotos a un salón
  const subirMultiplesFotosSalon = async (salonId, files) => {
    try {
      setError(null);
      const resultado = await salonesApi.uploadMultipleSalonPhotos(salonId, files);
      
      // Actualizar el salón con las nuevas fotos
      setSalones(prev => 
        prev.map(salon => {
          if (salon.id === salonId) {
            const fotosActualizadas = salon.fotos ? [...salon.fotos, ...resultado.fotos] : resultado.fotos;
            return { ...salon, fotos: fotosActualizadas };
          }
          return salon;
        })
      );
      
      return { success: true, fotos: resultado.fotos };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Eliminar foto de un salón
  const eliminarFotoSalon = async (salonId, fotoId) => {
    try {
      setError(null);
      await salonesApi.deleteSalonPhoto(salonId, fotoId);
      
      // Actualizar el salón removiendo la foto
      setSalones(prev => 
        prev.map(salon => {
          if (salon.id === salonId) {
            const fotosActualizadas = salon.fotos ? salon.fotos.filter(foto => foto.id !== fotoId) : [];
            return { ...salon, fotos: fotosActualizadas };
          }
          return salon;
        })
      );
      
      return { success: true };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Marcar foto como principal
  const marcarFotoPrincipal = async (salonId, fotoId) => {
    try {
      setError(null);
      await salonesApi.updateFotoPrincipal(salonId, fotoId);
      
      // Actualizar el estado de las fotos
      setSalones(prev => 
        prev.map(salon => {
          if (salon.id === salonId && salon.fotos) {
            const fotosActualizadas = salon.fotos.map(foto => ({
              ...foto,
              es_principal: foto.id === fotoId
            }));
            return { ...salon, fotos: fotosActualizadas };
          }
          return salon;
        })
      );
      
      return { success: true };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Obtener un salón específico por ID (con datos actualizados)
  const obtenerSalonPorId = async (id) => {
    try {
      const salon = await salonesApi.getSalonById(id);
      return salon;
    } catch (err) {
      console.error('Error al obtener salón:', err);
      return salones.find(salon => salon.id === parseInt(id));
    }
  };

  // Cargar salones y etiquetas al montar el componente
  useEffect(() => {
    cargarSalones();
    cargarEtiquetas();
  }, []);

  return {
    salones,
    etiquetas,
    loading,
    loadingEtiquetas,
    error,
    cargarSalones,
    cargarEtiquetas,
    crearSalon,
    actualizarSalon,
    eliminarSalon,
    obtenerSalonPorId,
    actualizarEtiquetasSalon,
    subirFotoSalon,
    subirMultiplesFotosSalon,
    eliminarFotoSalon,
    marcarFotoPrincipal,
    refetch: cargarSalones
  };
};