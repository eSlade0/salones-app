import { useState, useEffect, useCallback } from 'react';
import { favoritosApi } from '../api/favoritosApi';

export const useFavoritos = () => {
  const [favoritos, setFavoritos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Obtener favoritos del cliente
  const fetchFavoritos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await favoritosApi.getFavoritos();
      setFavoritos(data);
      return data;
    } catch (err) {
      setError(err.message);
      setFavoritos([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Agregar a favoritos
  const agregarFavorito = useCallback(async (salonId) => {
    setError(null);
    try {
      const result = await favoritosApi.addFavorito(salonId);
      await fetchFavoritos();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [fetchFavoritos]);

  // Eliminar de favoritos
  const eliminarFavorito = useCallback(async (salonId) => {
    setError(null);
    try {
      const result = await favoritosApi.removeFavorito(salonId);
      await fetchFavoritos();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [fetchFavoritos]);

  // Toggle favorito
  const toggleFavorito = useCallback(async (salonId) => {
    setError(null);
    try {
      const result = await favoritosApi.toggleFavorito(salonId);
      await fetchFavoritos();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [fetchFavoritos]);

  // Verificar si un salón está en favoritos
  const checkFavorito = useCallback(async (salonId) => {
    try {
      const result = await favoritosApi.checkFavorito(salonId);
      return result.esFavorito;
    } catch (err) {
      console.error('Error al verificar favorito:', err);
      return false;
    }
  }, []);

  // Cargar automáticamente los favoritos al montar el componente
  useEffect(() => {
    fetchFavoritos();
  }, [fetchFavoritos]);

  return {
    favoritos,
    loading,
    error,
    agregarFavorito,
    eliminarFavorito,
    toggleFavorito,
    checkFavorito,
    fetchFavoritos,
    refetch: fetchFavoritos
  };
};

// Hook ligero para verificar/toggle de favoritos (sin cargar la lista completa)
export const useFavoritoToggle = (salonId) => {
  const [esFavorito, setEsFavorito] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Verificar si está en favoritos
  const checkFavorito = useCallback(async () => {
    if (!salonId) return;
    
    setLoading(true);
    try {
      const result = await favoritosApi.checkFavorito(salonId);
      setEsFavorito(result.esFavorito);
    } catch (err) {
      console.error('Error al verificar favorito:', err);
      setEsFavorito(false);
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  // Toggle favorito
  const toggle = useCallback(async () => {
    if (!salonId) return;
    
    setLoading(true);
    setError(null);
    try {
      const result = await favoritosApi.toggleFavorito(salonId);
      setEsFavorito(result.esFavorito);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  // Verificar al montar
  useEffect(() => {
    checkFavorito();
  }, [checkFavorito]);

  return {
    esFavorito,
    loading,
    error,
    toggle,
    refetch: checkFavorito
  };
};