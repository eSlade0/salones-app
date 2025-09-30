// src/hooks/useReservas.js
import { useState, useEffect, useCallback } from 'react';
import { reservasApi } from '../api/reservasApi';

export const useReservas = () => {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Obtener reservas del cliente
  const fetchReservasCliente = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reservasApi.getReservasCliente();
      setReservas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Crear nueva reserva
  const crearReserva = useCallback(async (reservaData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await reservasApi.createReserva(reservaData);
      // Refrescar la lista de reservas después de crear una nueva
      await fetchReservasCliente();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchReservasCliente]);

  return {
    reservas,
    loading,
    error,
    crearReserva,
    fetchReservasCliente
  };
};

// Hook específico para la disponibilidad de un salón
export const useDisponibilidadSalon = (salonId) => {
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDisponibilidad = useCallback(async (fecha) => {
    if (!salonId || !fecha) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await reservasApi.getDisponibilidadSalon(salonId, fecha);
      setDisponibilidad(data);
    } catch (err) {
      setError(err.message);
      setDisponibilidad(null);
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  return {
    disponibilidad,
    loading,
    error,
    fetchDisponibilidad
  };
};