import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  DollarSign,
  Building,
  Users,
  Check,
  AlertTriangle,
  Ban
} from 'lucide-react';

const ReservaDetailModal = ({
  reserva,
  isOpen,
  onClose,
  onCambiarEstado
}) => {
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen || !reserva) return null;

  // Formatear fecha
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Formatear hora
  const formatearHora = (hora) => {
    if (!hora) return '';
    return hora.slice(0, 5);
  };

  // Obtener color de estado
  const getEstadoColor = (estado) => {
    const colores = {
      pendiente: 'text-yellow-600 bg-yellow-100',
      pendiente_confirmacion: 'text-orange-600 bg-orange-100',
      pendiente_pago: 'text-blue-600 bg-blue-100',
      confirmada: 'text-green-600 bg-green-100',
      cancelada: 'text-red-600 bg-red-100',
      completada: 'text-blue-600 bg-blue-100'
    };
    return colores[estado] || 'text-gray-600 bg-gray-100';
  };

  // Manejar cambio de estado
  const handleCambiarEstado = async (nuevoEstado) => {
    setIsUpdating(true);
    try {
      await onCambiarEstado(reserva.id, nuevoEstado);
      // El modal se cerrará cuando se actualice el estado
    } finally {
      setIsUpdating(false);
    }
  };

  // Obtener acciones disponibles según el estado
  const getAccionesDisponibles = () => {
    switch (reserva.estado) {
      case 'pendiente':
      case 'pendiente_confirmacion':
        return [
          {
            accion: 'pendiente_pago',
            texto: 'Confirmar y solicitar pago',
            color: 'bg-green-600 hover:bg-green-700',
            icon: Check
          },
          {
            accion: 'cancelada',
            texto: 'Rechazar Reserva',
            color: 'bg-red-600 hover:bg-red-700',
            icon: Ban
          }
        ];
      case 'confirmada':
        return [
          {
            accion: 'completada',
            texto: 'Marcar como Completada',
            color: 'bg-blue-600 hover:bg-blue-700',
            icon: Check
          }
        ];
      default:
        return [];
    }
  };

  const acciones = getAccionesDisponibles();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Detalle de Reserva</h2>
            <p className="text-sm text-gray-600">ID: #{reserva.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6 space-y-6">
          {/* Estado y Precio */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${getEstadoColor(reserva.estado)}`}>
                {reserva.estado.charAt(0).toUpperCase() + reserva.estado.slice(1)}
              </span>
              {(reserva.estado === 'pendiente' || reserva.estado === 'pendiente_confirmacion') && (
                <div className="flex items-center gap-1 text-sm text-yellow-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Requiere atención</span>
                </div>
              )}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Precio Total</p>
              <p className="text-2xl font-bold text-emerald-600">
                ${parseFloat(reserva.precio_total).toLocaleString('es-AR')}
              </p>
            </div>
          </div>

          {/* Información del Evento */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Información del Evento</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Building className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Salón</p>
                  <p className="font-medium">{reserva.salon_nombre}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Fecha</p>
                  <p className="font-medium">{formatearFecha(reserva.fecha_evento)}</p>
                </div>
              </div>

              {reserva.hora_inicio && (
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Horario</p>
                    <p className="font-medium">
                      {formatearHora(reserva.hora_inicio)}
                      {reserva.hora_fin && ` - ${formatearHora(reserva.hora_fin)}`}
                    </p>
                  </div>
                </div>
              )}

              {reserva.salon_direccion && (
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Dirección</p>
                    <p className="font-medium">{reserva.salon_direccion}</p>
                  </div>
                </div>
              )}

              {reserva.salon_capacidad && (
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Capacidad del Salón</p>
                    <p className="font-medium">{reserva.salon_capacidad} personas</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Información del Cliente */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Información del Cliente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Nombre completo</p>
                  <p className="font-medium">{reserva.cliente_nombre || 'No disponible'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  {reserva.cliente_email ? (
                    <a href={`mailto:${reserva.cliente_email}`} className="font-medium text-emerald-600 hover:underline">
                      {reserva.cliente_email}
                    </a>
                  ) : (
                    <p className="font-medium text-gray-400 italic">No proporcionado</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Teléfono</p>
                  {reserva.cliente_telefono ? (
                    <a href={`tel:${reserva.cliente_telefono}`} className="font-medium text-emerald-600 hover:underline">
                      {reserva.cliente_telefono}
                    </a>
                  ) : (
                    <p className="font-medium text-gray-400 italic">No proporcionado</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Tipo de cliente</p>
                  <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${(reserva.tipo_cliente === 'usuario_registrado' || reserva.usuario_id)
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-orange-100 text-orange-700'
                    }`}>
                    {(reserva.tipo_cliente === 'usuario_registrado' || reserva.usuario_id) ? 'Registrado' : 'Externo'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Información del Turno y Pago */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Detalles de Pago</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reserva.turno_nombre && (
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Turno</p>
                    <p className="font-medium">{reserva.turno_nombre}</p>
                  </div>
                </div>
              )}

              {reserva.estado_pago && (
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Estado del pago</p>
                    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${reserva.estado_pago === 'pagado'
                      ? 'bg-green-100 text-green-700'
                      : reserva.estado_pago === 'pendiente'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-600'
                      }`}>
                      {reserva.estado_pago.charAt(0).toUpperCase() + reserva.estado_pago.slice(1)}
                    </span>
                  </div>
                </div>
              )}

              {reserva.horas_extension > 0 && (
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-sm text-gray-600">Extensión</p>
                    <p className="font-medium text-blue-700">
                      +{reserva.horas_extension} hora{reserva.horas_extension > 1 ? 's' : ''}
                      {reserva.precio_extension && ` ($${parseFloat(reserva.precio_extension).toLocaleString('es-AR')})`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Información de la Reserva */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Información de la Reserva</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Creada el</p>
                <p className="font-medium">{formatearFecha(reserva.created_at)}</p>
              </div>

              {reserva.updated_at && reserva.updated_at !== reserva.created_at && (
                <div>
                  <p className="text-gray-600">Última actualización</p>
                  <p className="font-medium">{formatearFecha(reserva.updated_at)}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Acciones */}
        {acciones.length > 0 && (
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Acciones</h3>
            <div className="flex flex-wrap gap-3">
              {acciones.map((accion) => {
                const IconComponent = accion.icon;
                return (
                  <button
                    key={accion.accion}
                    onClick={() => handleCambiarEstado(accion.accion)}
                    disabled={isUpdating}
                    className={`flex items-center gap-2 px-4 py-2 text-white font-medium rounded-lg transition-colors disabled:opacity-50 ${accion.color}`}
                  >
                    <IconComponent className="w-4 h-4" />
                    {isUpdating ? 'Actualizando...' : accion.texto}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservaDetailModal;