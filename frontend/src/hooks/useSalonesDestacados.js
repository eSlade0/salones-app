// src/hooks/useSalonesDestacados.js
import { useState, useEffect } from 'react';
import { salonesApi } from '../api/salonesApi';

export const useSalonesDestacados = (limite = 8) => {
  const [salones, setSalones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSalones = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Obtener todos los salones
        const data = await salonesApi.getSalones();
        
        // Ordenar por calificación y tomar los primeros N
        const salonesDestacados = data
          .sort((a, b) => (b.calificacion_promedio || 0) - (a.calificacion_promedio || 0))
          .slice(0, limite);
        
        setSalones(salonesDestacados);
      } catch (err) {
        console.error('Error al cargar salones destacados:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSalones();
  }, [limite]);

  return { salones, loading, error };
};