// frontend/src/hooks/useTurnos.js
import { useState, useCallback } from 'react';
import { turnosApi } from '../api/turnosApi';

export const useTurnos = (salonId) => {
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cargar turnos del salón
  const fetchTurnos = useCallback(async () => {
    if (!salonId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await turnosApi.getTurnosBySalon(salonId);
      setTurnos(data);
    } catch (err) {
      setError(err.message);
      console.error('Error al cargar turnos:', err);
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  // Crear turno
  const crearTurno = useCallback(async (turnoData) => {
    setError(null);
    try {
      const nuevoTurno = await turnosApi.createTurno(salonId, turnoData);
      setTurnos(prev => [...prev, nuevoTurno]);
      return { success: true, turno: nuevoTurno };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  }, [salonId]);

  // Actualizar turno
  const actualizarTurno = useCallback(async (turnoId, turnoData) => {
    setError(null);
    try {
      const turnoActualizado = await turnosApi.updateTurno(salonId, turnoId, turnoData);
      setTurnos(prev => 
        prev.map(turno => turno.id === turnoId ? turnoActualizado : turno)
      );
      return { success: true, turno: turnoActualizado };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  }, [salonId]);

  // Eliminar turno
  const eliminarTurno = useCallback(async (turnoId) => {
    setError(null);
    try {
      await turnosApi.deleteTurno(salonId, turnoId);
      setTurnos(prev => prev.filter(turno => turno.id !== turnoId));
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  }, [salonId]);

  return {
    turnos,
    loading,
    error,
    fetchTurnos,
    crearTurno,
    actualizarTurno,
    eliminarTurno
  };
};

// Hook para obtener turnos disponibles por fecha (para clientes)
export const useTurnosDisponibles = (salonId) => {
  const [turnosDisponibles, setTurnosDisponibles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTurnosDisponibles = useCallback(async (fecha) => {
    if (!salonId || !fecha) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await turnosApi.getTurnosDisponiblesPorFecha(salonId, fecha);
      setTurnosDisponibles(data);
    } catch (err) {
      setError(err.message);
      console.error('Error al cargar turnos disponibles:', err);
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  return {
    turnosDisponibles,
    loading,
    error,
    fetchTurnosDisponibles
  };
};