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
      return data;
    } catch (err) {
      setError(err.message);
      setReservas([]);
      throw err;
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

  // Filtrar reservas por estado
  const filtrarPorEstado = useCallback((estado) => {
    if (!estado || estado === 'todas') return reservas;
    return reservas.filter(r => r.estado === estado);
  }, [reservas]);

  // Obtener estadísticas de las reservas
  const getEstadisticas = useCallback(() => {
    const pendientes = reservas.filter(r => r.estado === 'pendiente').length;
    const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
    const completadas = reservas.filter(r => r.estado === 'completada').length;
    const canceladas = reservas.filter(r => r.estado === 'cancelada').length;

    return {
      total: reservas.length,
      pendientes,
      confirmadas,
      completadas,
      canceladas
    };
  }, [reservas]);

  // Cargar automáticamente las reservas al montar el componente
  useEffect(() => {
    fetchReservasCliente();
  }, [fetchReservasCliente]);

  return {
    reservas,
    loading,
    error,
    crearReserva,
    fetchReservasCliente,
    filtrarPorEstado,
    getEstadisticas,
    refetch: fetchReservasCliente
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
      return data;
    } catch (err) {
      setError(err.message);
      setDisponibilidad(null);
      throw err;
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

// Hook para obtener fechas ocupadas (para calendario)
export const useFechasOcupadas = (salonId) => {
  const [fechasOcupadas, setFechasOcupadas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFechasOcupadas = useCallback(async (fechaInicio, fechaFin) => {
    if (!salonId || !fechaInicio || !fechaFin) return;

    setLoading(true);
    setError(null);
    try {
      const fechas = await reservasApi.getFechasOcupadas(salonId, fechaInicio, fechaFin);
      setFechasOcupadas(fechas);
      return fechas;
    } catch (err) {
      setError(err.message);
      setFechasOcupadas([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  return {
    fechasOcupadas,
    loading,
    error,
    fetchFechasOcupadas
  };
};