import { useState, useEffect } from 'react';
import { reservasApi } from '../api/reservasApi';

export const useReservasPropietario = () => {
  const [reservas, setReservas] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    totalReservas: 0,
    pendientes: 0,
    confirmadas: 0,
    canceladas: 0,
    completadas: 0,
    ingresosTotales: 0,
    ingresosMesActual: 0
  });
  const [reservasProximas, setReservasProximas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar todas las reservas del propietario
  const cargarReservas = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reservasApi.getReservasPropietario();
      setReservas(data);
    } catch (err) {
      setError(err.message);
      console.error('Error al cargar reservas:', err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar estadísticas de reservas
  const cargarEstadisticas = async () => {
    try {
      const data = await reservasApi.getEstadisticasReservas();
      setEstadisticas(data);
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
    }
  };

  // Cargar reservas próximas
  const cargarReservasProximas = async (limite = 5) => {
    try {
      const data = await reservasApi.getReservasProximas(limite);
      setReservasProximas(data);
    } catch (err) {
      console.error('Error al cargar reservas próximas:', err);
    }
  };

  // Actualizar estado de una reserva
  const actualizarEstadoReserva = async (reservaId, nuevoEstado) => {
    try {
      setError(null);
      let resultado;

      // Manejar acciones especiales para reservas manuales
      if (nuevoEstado === 'aprobar') {
        resultado = await reservasApi.aprobarReservaManual(reservaId);
      } else if (nuevoEstado === 'rechazar') {
        resultado = await reservasApi.rechazarReservaManual(reservaId);
      } else {
        // Estados normales
        resultado = await reservasApi.updateEstadoReserva(reservaId, nuevoEstado);
      }

      // Recargar todas las reservas para mantener sincronización
      await cargarReservas();
      await cargarEstadisticas();
      await cargarReservasProximas();

      return { success: true, reserva: resultado.reserva };
    } catch (err) {
      const errorMsg = err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Obtener reserva por ID
  const obtenerReservaPorId = async (reservaId) => {
    try {
      const reserva = await reservasApi.getReservaById(reservaId);
      return reserva;
    } catch (err) {
      console.error('Error al obtener reserva:', err);
      // Fallback: buscar en el estado local
      return reservas.find(r => r.id === parseInt(reservaId));
    }
  };

  // Verificar disponibilidad
  const verificarDisponibilidad = async (salonId, fechaEvento, horaInicio, horaFin) => {
    try {
      const resultado = await reservasApi.verificarDisponibilidad(salonId, fechaEvento, horaInicio, horaFin);
      return resultado;
    } catch (err) {
      console.error('Error al verificar disponibilidad:', err);
      return { disponible: false, error: err.message };
    }
  };

  // Filtrar reservas por estado
  const filtrarReservasPorEstado = (estado) => {
    if (!estado || estado === 'todas') return reservas;
    return reservas.filter(reserva => reserva.estado === estado);
  };

  // Filtrar reservas por rango de fechas
  const filtrarReservasPorFecha = (fechaInicio, fechaFin) => {
    return reservas.filter(reserva => {
      const fechaReserva = new Date(reserva.fecha_evento);
      const inicio = new Date(fechaInicio);
      const fin = new Date(fechaFin);
      return fechaReserva >= inicio && fechaReserva <= fin;
    });
  };

  // Obtener reservas de hoy
  const getReservasHoy = () => {
    const hoy = new Date().toISOString().split('T')[0];
    return reservas.filter(reserva =>
      reserva.fecha_evento === hoy &&
      ['confirmada', 'pendiente'].includes(reserva.estado)
    );
  };

  // Recargar todos los datos
  const refetchAll = async () => {
    await Promise.all([
      cargarReservas(),
      cargarEstadisticas(),
      cargarReservasProximas()
    ]);
  };

  // Cargar datos iniciales
  useEffect(() => {
    const initData = async () => {
      await Promise.all([
        cargarReservas(),
        cargarEstadisticas(),
        cargarReservasProximas()
      ]);
    };

    initData();
  }, []);

  return {
    // Estados
    reservas,
    estadisticas,
    reservasProximas,
    loading,
    error,

    // Acciones
    cargarReservas,
    cargarEstadisticas,
    cargarReservasProximas,
    actualizarEstadoReserva,
    obtenerReservaPorId,
    verificarDisponibilidad,

    // Utilidades
    filtrarReservasPorEstado,
    filtrarReservasPorFecha,
    getReservasHoy,
    refetchAll,

    // Alias para compatibilidad
    refetch: refetchAll
  };
};