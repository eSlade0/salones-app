// src/hooks/useSalonDetalle.js
import { useState, useEffect } from 'react';
import { salonesApi } from '../api/salonesApi';

export const useSalonDetalle = (salonId) => {
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSalonDetalle = async () => {
      if (!salonId) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        console.log('🔍 Cargando detalles del salón:', salonId);
        
        // Usar la API centralizada
        const data = await salonesApi.getSalonById(salonId);
        
        console.log('✅ Detalles del salón cargados:', data);
        
        // Transformar datos si es necesario
        const salonTransformado = {
          ...data,
          // Asegurar que los servicios tengan el formato correcto
          servicios: data.servicios || { incluidos: [], adicionales: [] },
          // Asegurar que las fotos estén disponibles
          fotos: data.fotos || [],
          // Calcular precio total si no existe
          precio: data.precio_base || data.precio || 0,
          precio_base: data.precio_base || data.precio || 0
        };
        
        setSalon(salonTransformado);
      } catch (err) {
        console.error('❌ Error al obtener detalles del salón:', err);
        setError(err.message || 'Error al cargar los detalles del salón');
        setSalon(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSalonDetalle();
  }, [salonId]);

  return { salon, loading, error };
};