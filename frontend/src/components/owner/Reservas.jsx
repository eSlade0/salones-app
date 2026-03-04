import React, { useState, useMemo } from 'react';
import { RefreshCw, Loader, AlertCircle, Building2 } from 'lucide-react';
import { useReservasPropietario } from '../../hooks/useReservasPropietario';
import ReservasStatsCards from './reservas/ReservasStatsCards';
import ReservasList from './reservas/ReservasList';
import ReservaDetailModal from './reservas/ReservaDetailModal';

const Reservas = ({ user, salones = [], salonId = '', onSalonChange }) => {
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const {
    reservas,
    estadisticas,
    loading,
    error,
    actualizarEstadoReserva,
    obtenerReservaPorId,
    refetchAll
  } = useReservasPropietario();

  const reservasFiltradas = useMemo(() => {
    return salonId 
      ? reservas.filter(r => r.salon_id === salonId || r.salon_id === parseInt(salonId))
      : reservas;
  }, [reservas, salonId]);

  const estadisticasFiltradas = useMemo(() => {
    if (!salonId) return estadisticas;
    
    const hoy = new Date();
    const esEsteMes = (dateStr) => {
      const d = new Date(dateStr);
      return d.getMonth() === hoy.getMonth() && d.getFullYear() === hoy.getFullYear();
    };

    return {
      totalReservas: reservasFiltradas.length,
      pendientes: reservasFiltradas.filter(r => ['pendiente', 'pendiente_pago', 'pendiente_confirmacion'].includes(r.estado)).length,
      confirmadas: reservasFiltradas.filter(r => r.estado === 'confirmada').length,
      canceladas: reservasFiltradas.filter(r => r.estado === 'cancelada').length,
      completadas: reservasFiltradas.filter(r => r.estado === 'completada').length,
      ingresosTotales: reservasFiltradas.filter(r => ['confirmada', 'completada'].includes(r.estado)).reduce((acc, r) => acc + parseFloat(r.precio_total || 0), 0),
      ingresosMesActual: reservasFiltradas.filter(r => ['confirmada', 'completada'].includes(r.estado) && esEsteMes(r.fecha_evento)).reduce((acc, r) => acc + parseFloat(r.precio_total || 0), 0),
    };
  }, [reservasFiltradas, salonId, estadisticas]);

  // Manejar ver detalle de reserva
  const handleVerDetalle = async (reserva) => {
    try {
      // Obtener datos completos de la reserva
      const reservaCompleta = await obtenerReservaPorId(reserva.id);
      setReservaSeleccionada(reservaCompleta || reserva);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error al obtener detalles de la reserva:', error);
      // Usar datos básicos como fallback
      setReservaSeleccionada(reserva);
      setShowDetailModal(true);
    }
  };

  // Manejar cambio de estado
  const handleCambiarEstado = async (reservaId, nuevoEstado) => {
    const resultado = await actualizarEstadoReserva(reservaId, nuevoEstado);
    
    if (resultado.success) {
      // Cerrar modal si está abierto
      if (showDetailModal && reservaSeleccionada?.id === reservaId) {
        setShowDetailModal(false);
        setReservaSeleccionada(null);
      }
    }
    
    return resultado;
  };

  // Manejar refresh manual
  const handleRefresh = async () => {
    await refetchAll();
  };

  // Componente de loading inicial
  if (loading && reservas.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando reservas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reservas</h1>
          <p className="text-gray-600">Gestiona las reservas de tus salones</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {salones.length > 0 && onSalonChange && (
            <div className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
              <Building2 className="w-5 h-5 text-gray-400" />
              <select
                value={salonId}
                onChange={(e) => onSalonChange(e.target.value ? parseInt(e.target.value) : '')}
                className="border-none text-sm font-medium text-gray-700 focus:ring-0 cursor-pointer bg-transparent outline-none min-w-[200px]"
              >
                <option value="">Todos los salones</option>
                {salones.map(salon => (
                  <option key={salon.id} value={salon.id}>{salon.nombre}</option>
                ))}
              </select>
            </div>
          )}
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
            <div className="flex-1">
              <p className="text-red-800">{error}</p>
            </div>
            <button
              onClick={handleRefresh}
              className="text-red-600 hover:text-red-700 font-medium"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Estadísticas */}
      <ReservasStatsCards 
        estadisticas={estadisticasFiltradas} 
        loading={loading && !estadisticas.totalReservas}
      />

      {/* Lista de reservas */}
      <ReservasList
        reservas={reservasFiltradas}
        loading={loading && reservas.length === 0}
        onVerDetalle={handleVerDetalle}
        onCambiarEstado={handleCambiarEstado}
      />

      {/* Modal de detalle */}
      <ReservaDetailModal
        reserva={reservaSeleccionada}
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setReservaSeleccionada(null);
        }}
        onCambiarEstado={handleCambiarEstado}
      />

      {/* Estado vacío personalizado */}
      {!loading && reservasFiltradas.length === 0 && !error && (
        <div className="text-center py-20">
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No tienes reservas aún
            </h2>
            <p className="text-gray-600 mb-8">
              Las reservas aparecerán aquí cuando los clientes reserven tus salones. 
              Asegúrate de que tus salones estén publicados y visibles.
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <p>💡 <strong>Tip:</strong> Promociona tus salones en redes sociales</p>
              <p>📸 <strong>Recuerda:</strong> Sube fotos atractivas de tus salones</p>
              <p>💰 <strong>Importante:</strong> Mantén precios competitivos</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reservas;