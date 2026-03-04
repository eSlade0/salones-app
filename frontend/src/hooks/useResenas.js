import { useState, useEffect, useCallback } from 'react';
import { resenasApi } from '../api/resenasApi';

// Hook principal para reseñas de un salón
export const useResenasSalon = (salonId) => {
  const [resenas, setResenas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResenas = useCallback(async () => {
    if (!salonId) return;

    setLoading(true);
    setError(null);
    try {
      const data = await resenasApi.getResenasBySalon(salonId);
      setResenas(data);
      return data;
    } catch (err) {
      setError(err.message);
      setResenas([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  useEffect(() => {
    fetchResenas();
  }, [fetchResenas]);

  return {
    resenas,
    loading,
    error,
    refetch: fetchResenas
  };
};

// Hook para estadísticas de reseñas
export const useEstadisticasResenas = (salonId) => {
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchEstadisticas = useCallback(async () => {
    if (!salonId) return;

    setLoading(true);
    setError(null);
    try {
      const data = await resenasApi.getEstadisticasResenas(salonId);
      setEstadisticas(data);
      return data;
    } catch (err) {
      setError(err.message);
      setEstadisticas(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  useEffect(() => {
    fetchEstadisticas();
  }, [fetchEstadisticas]);

  return {
    estadisticas,
    loading,
    error,
    refetch: fetchEstadisticas
  };
};

// Hook para crear/editar reseña
export const useResenaForm = (salonId) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const crearResena = useCallback(async (resenaData) => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await resenasApi.createResena({
        salon_id: salonId,
        ...resenaData
      });
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [salonId]);

  const actualizarResena = useCallback(async (resenaId, resenaData) => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await resenasApi.updateResena(resenaId, resenaData);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const eliminarResena = useCallback(async (resenaId) => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await resenasApi.deleteResena(resenaId);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return {
    crearResena,
    actualizarResena,
    eliminarResena,
    submitting,
    error
  };
};

// Hook para verificar permisos de reseña
export const usePuedeResenar = (salonId) => {
  const [permisos, setPermisos] = useState({
    puedeResenar: false,
    tieneReservaCompletada: false,
    yaReseno: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const checkPermisos = useCallback(async () => {
    if (!salonId) return;

    setLoading(true);
    setError(null);
    try {
      const data = await resenasApi.checkPuedeResenar(salonId);
      setPermisos(data);
      return data;
    } catch (err) {
      setError(err.message);
      setPermisos({
        puedeResenar: false,
        tieneReservaCompletada: false,
        yaReseno: false
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  useEffect(() => {
    checkPermisos();
  }, [checkPermisos]);

  return {
    ...permisos,
    loading,
    error,
    refetch: checkPermisos
  };
};

// Hook para obtener reseña del usuario
export const useResenaUsuario = (salonId) => {
  const [resena, setResena] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResenaUsuario = useCallback(async () => {
    if (!salonId) return;

    setLoading(true);
    setError(null);
    try {
      const data = await resenasApi.getResenaUsuario(salonId);
      setResena(data);
      return data;
    } catch (err) {
      setError(err.message);
      setResena(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  useEffect(() => {
    fetchResenaUsuario();
  }, [fetchResenaUsuario]);

  return {
    resena,
    loading,
    error,
    refetch: fetchResenaUsuario
  };
};

// Hook para obtener todas las reseñas del usuario activo
export const useMisResenas = () => {
  const [misResenas, setMisResenas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMisResenas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await resenasApi.getMisResenas();
      setMisResenas(data);
      return data;
    } catch (err) {
      setError(err.message);
      setMisResenas([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMisResenas();
  }, [fetchMisResenas]);

  return {
    misResenas,
    loading,
    error,
    refetch: fetchMisResenas
  };
};