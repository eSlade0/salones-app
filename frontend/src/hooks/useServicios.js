import { useState, useEffect } from 'react';
import { serviciosApi } from '../api/serviciosApi';

export const useServicios = () => {
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchServicios();
  }, []);

  const fetchServicios = async () => {
    try {
      setLoading(true);
      console.log('🔍 Cargando servicios desde:', `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/servicios`);
      const data = await serviciosApi.getAll();
      console.log('✅ Servicios cargados:', data);
      setServicios(data);
      setError(null);
    } catch (err) {
      console.error('❌ Error al cargar servicios:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    servicios,
    loading,
    error,
    refetch: fetchServicios
  };
};

export const useServiciosSalon = (salonId) => {
  const [servicios, setServicios] = useState({ incluidos: [], adicionales: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (salonId) {
      fetchServiciosSalon();
    }
  }, [salonId]);

  const fetchServiciosSalon = async () => {
    try {
      setLoading(true);
      const data = await serviciosApi.getBySalon(salonId);
      setServicios(data);
      setError(null);
    } catch (err) {
      console.error('Error al cargar servicios del salón:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateServicios = async (servicios) => {
    try {
      await serviciosApi.updateSalonServicios(salonId, servicios);
      await fetchServiciosSalon();
      return { success: true };
    } catch (err) {
      console.error('Error al actualizar servicios:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    servicios,
    loading,
    error,
    updateServicios,
    refetch: fetchServiciosSalon
  };
};