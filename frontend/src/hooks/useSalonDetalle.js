// src/hooks/useSalonDetalle.js
import { useState, useEffect } from 'react';

export const useSalonDetalle = (salonId) => {
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSalonDetalle = async () => {
      if (!salonId) return;
      
      try {
        setLoading(true);
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/salones/${salonId}`);
        
        if (!response.ok) {
          throw new Error('Error al cargar los detalles del salón');
        }
        
        const data = await response.json();
        setSalon(data);
        setError(null);
      } catch (err) {
        console.error('Error al obtener detalles del salón:', err);
        setError(err.message);
        setSalon(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSalonDetalle();
  }, [salonId]);

  return { salon, loading, error };
};