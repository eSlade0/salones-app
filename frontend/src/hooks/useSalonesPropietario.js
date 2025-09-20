import { useState, useEffect } from 'react';
import { salonesApi } from '../api/salonesApi';

export const useSalonesPropietario = () => {
  const [salones, setSalones] = useState([]);
  const [loading, setLoading] = useState(true);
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

  // Obtener un salón específico por ID
  const obtenerSalonPorId = (id) => {
    return salones.find(salon => salon.id === parseInt(id));
  };

  // Cargar salones al montar el componente
  useEffect(() => {
    cargarSalones();
  }, []);

  return {
    salones,
    loading,
    error,
    cargarSalones,
    crearSalon,
    actualizarSalon,
    eliminarSalon,
    obtenerSalonPorId,
    refetch: cargarSalones
  };
};