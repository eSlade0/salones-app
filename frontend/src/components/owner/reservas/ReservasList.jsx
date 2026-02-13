import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  User,
  Mail,
  Eye,
  Check,
  X,
  MoreHorizontal
} from 'lucide-react';

const ReservasList = ({
  reservas = [],
  loading = false,
  onVerDetalle,
  onCambiarEstado
}) => {
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [ordenPor, setOrdenPor] = useState('fecha_desc');
  const [procesando, setProcesando] = useState(null);

  // Filtrar reservas por estado
  const reservasFiltradas = filtroEstado === 'todas'
    ? reservas
    : reservas.filter(r => r.estado === filtroEstado);

  // Ordenar reservas
  const reservasOrdenadas = [...reservasFiltradas].sort((a, b) => {
    switch (ordenPor) {
      case 'fecha_asc':
        return new Date(a.fecha_evento) - new Date(b.fecha_evento);
      case 'fecha_desc':
        return new Date(b.fecha_evento) - new Date(a.fecha_evento);
      case 'created_asc':
        return new Date(a.created_at) - new Date(b.created_at);
      case 'created_desc':
        return new Date(b.created_at) - new Date(a.created_at);
      case 'precio_asc':
        return parseFloat(a.precio_total) - parseFloat(b.precio_total);
      case 'precio_desc':
        return parseFloat(b.precio_total) - parseFloat(a.precio_total);
      default:
        return new Date(b.fecha_evento) - new Date(a.fecha_evento);
    }
  });

  // Obtener badge de estado
  const getEstadoBadge = (estado) => {
    const badges = {
      pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      pendiente_confirmacion: 'bg-orange-100 text-orange-800 border-orange-200',
      pendiente_pago: 'bg-blue-100 text-blue-800 border-blue-200',
      confirmada: 'bg-green-100 text-green-800 border-green-200',
      cancelada: 'bg-red-100 text-red-800 border-red-200',
      completada: 'bg-blue-100 text-blue-800 border-blue-200'
    };

    return badges[estado] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  // Formatear fecha
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Formatear hora
  const formatearHora = (hora) => {
    if (!hora) return '';
    return hora.slice(0, 5);
  };

  const handleCambiarEstado = async (reservaId, nuevoEstado) => {
    setProcesando(reservaId);
    await onCambiarEstado(reservaId, nuevoEstado);
    setProcesando(null);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {Array(5).fill(0).map((_, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="w-32 h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="w-24 h-3 bg-gray-200 rounded"></div>
                  </div>
                  <div className="w-20 h-6 bg-gray-200 rounded-full"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="w-28 h-3 bg-gray-200 rounded"></div>
                  <div className="w-20 h-3 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      {/* Header con filtros */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Reservas</h2>
            <p className="text-sm text-gray-600">
              {reservasOrdenadas.length} reserva{reservasOrdenadas.length !== 1 ? 's' : ''}
              {filtroEstado !== 'todas' && ` ${filtroEstado}s`}
            </p>
          </div>

          <div className="flex gap-3">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="todas">Todas</option>
              <option value="pendiente">Pendientes</option>
              <option value="pendiente_confirmacion">Pendientes Confirmación</option>
              <option value="pendiente_pago">Pendientes Pago</option>
              <option value="confirmada">Confirmadas</option>
              <option value="cancelada">Canceladas</option>
              <option value="completada">Completadas</option>
            </select>

            <select
              value={ordenPor}
              onChange={(e) => setOrdenPor(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="fecha_desc">Fecha más reciente</option>
              <option value="fecha_asc">Fecha más antigua</option>
              <option value="created_desc">Creada más reciente</option>
              <option value="created_asc">Creada más antigua</option>
              <option value="precio_desc">Precio mayor</option>
              <option value="precio_asc">Precio menor</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de reservas */}
      <div className="divide-y divide-gray-100">
        {reservasOrdenadas.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filtroEstado === 'todas' ? 'No hay reservas' : `No hay reservas ${filtroEstado}s`}
            </h3>
            <p className="text-gray-500">
              {filtroEstado === 'todas'
                ? 'Las reservas aparecerán aquí cuando los clientes reserven tus salones.'
                : `Cambia el filtro para ver reservas con otros estados.`
              }
            </p>
          </div>
        ) : (
          reservasOrdenadas.map((reserva) => (
            <ReservaItem
              key={reserva.id}
              reserva={reserva}
              onVerDetalle={onVerDetalle}
              onCambiarEstado={handleCambiarEstado}
              getEstadoBadge={getEstadoBadge}
              formatearFecha={formatearFecha}
              formatearHora={formatearHora}
              procesando={procesando === reserva.id}
            />
          ))
        )}
      </div>
    </div>
  );
};

// Componente individual de reserva
const ReservaItem = ({
  reserva,
  onVerDetalle,
  onCambiarEstado,
  getEstadoBadge,
  formatearFecha,
  formatearHora,
  procesando = false
}) => {
  const [showAcciones, setShowAcciones] = useState(false);

  const handleCambiarEstado = async (nuevoEstado) => {
    await onCambiarEstado(reserva.id, nuevoEstado);
    setShowAcciones(false);
  };

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors relative">
      {procesando && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            <p className="mt-2 text-sm text-gray-600">Actualizando...</p>
          </div>
        </div>
      )}

      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-gray-900">
              {reserva.salon_nombre}
            </h3>
            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getEstadoBadge(reserva.estado)}`}>
              {reserva.estado.charAt(0).toUpperCase() + reserva.estado.slice(1)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
            <User className="w-4 h-4" />
            <span>{reserva.cliente_nombre}</span>
            {reserva.cliente_email && (
              <>
                <span>•</span>
                <Mail className="w-4 h-4" />
                <span className="truncate max-w-[200px]">{reserva.cliente_email}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-emerald-600">
            ${parseFloat(reserva.precio_total).toLocaleString('es-AR')}
          </span>

          <div className="relative">
            <button
              onClick={() => setShowAcciones(!showAcciones)}
              disabled={procesando}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showAcciones && !procesando && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                <button
                  onClick={() => {
                    onVerDetalle(reserva);
                    setShowAcciones(false);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
                >
                  <Eye className="w-4 h-4" />
                  Ver detalles
                </button>


                {/* Acciones para reservas pendientes de aprobación (modo manual) */}
                {reserva.estado === 'pendiente' && (
                  <>
                    <button
                      onClick={() => handleCambiarEstado('aprobar')}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                    >
                      <Check className="w-4 h-4" />
                      Aprobar reserva
                    </button>
                    <button
                      onClick={() => handleCambiarEstado('rechazar')}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50 rounded-b-lg"
                    >
                      <X className="w-4 h-4" />
                      Rechazar reserva
                    </button>
                  </>
                )}

                {/* Acciones para reservas pendientes de confirmación */}
                {reserva.estado === 'pendiente_confirmacion' && (
                  <>
                    <button
                      onClick={() => handleCambiarEstado('pendiente_pago')}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                    >
                      <Check className="w-4 h-4" />
                      Confirmar y solicitar pago
                    </button>
                    <button
                      onClick={() => handleCambiarEstado('cancelada')}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50 rounded-b-lg"
                    >
                      <X className="w-4 h-4" />
                      Cancelar
                    </button>
                  </>
                )}

                {reserva.estado === 'confirmada' && (
                  <button
                    onClick={() => handleCambiarEstado('completada')}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-700 hover:bg-blue-50 rounded-b-lg"
                  >
                    <Check className="w-4 h-4" />
                    Marcar completada
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-y-4 gap-x-8 text-sm text-gray-600 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
        <div className="flex items-center gap-2.5 min-w-[180px]">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-gray-200 shadow-sm text-emerald-600">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 leading-none mb-1">Fecha Evento</p>
            <p className="font-semibold text-gray-900">{formatearFecha(reserva.fecha_evento)}</p>
          </div>
        </div>

        {reserva.hora_inicio && (
          <div className="flex items-center gap-2.5 min-w-[140px]">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border border-gray-200 shadow-sm text-blue-600">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 leading-none mb-1">Horario</p>
              <p className="font-semibold text-gray-900">
                {formatearHora(reserva.hora_inicio)}
                {reserva.hora_fin && ` - ${formatearHora(reserva.hora_fin)}`}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2.5 ml-auto">
          <div className="text-right">
            <p className="text-[10px] uppercase font-bold text-gray-400 leading-none mb-1">Solicitado el</p>
            <p className="text-xs font-medium text-gray-500">{formatearFecha(reserva.created_at)}</p>
          </div>
        </div>
      </div>

      {/* Click fuera para cerrar menú */}
      {showAcciones && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowAcciones(false)}
        ></div>
      )}
    </div>
  );
};

export default ReservasList;  