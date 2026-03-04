import React, { useState } from 'react';
import { Calendar, Clock, MapPin, DollarSign, FileText, Download, Mail, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ResenaModal from './ResenaModal';
import { useToast } from '../../hooks/useToast';
import Toast from '../Toast';
// CheckoutMP removido - usando página de pago ficticio
import { useResenaForm, usePuedeResenar, useResenaUsuario } from '../../hooks/useResenas';
import { reservasApi } from '../../api/reservasApi';
import { useChat } from '../../contexts/ChatContext';

const ReservationCard = ({ reserva }) => {
  const navigate = useNavigate();
  const { openChat } = useChat();
  const [showResenaModal, setShowResenaModal] = useState(false);
  const { toast, showToast, hideToast } = useToast();

  // 🆕 Estados para comprobante
  const [descargando, setDescargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  // Estado de checkout removido - ahora redirige a página de pago ficticio

  // Hooks de reseñas
  const { puedeResenar, yaReseno } = usePuedeResenar(reserva.salon_id);
  const { resena: resenaExistente, refetch: refetchResena } = useResenaUsuario(reserva.salon_id);
  const { crearResena, actualizarResena, submitting } = useResenaForm(reserva.salon_id);

  // 🆕 Estados que permiten descargar comprobante
  const estadosPermitidos = ['confirmada', 'pagada', 'completada'];
  const puedeDescargarComprobante = estadosPermitidos.includes(reserva.estado);

  // Formatear fecha
  const formatearFecha = (fecha) => {
    if (!fecha) return 'Fecha no disponible';

    const [year, month, day] = fecha.toString().split('T')[0].split('-');
    const fechaObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));

    return fechaObj.toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Formatear hora
  const formatearHora = (hora) => {
    if (!hora) return '';
    return hora.slice(0, 5); // "HH:MM"
  };

  // Formatear dirección
  const formatearDireccion = () => {
    const partes = [];
    if (reserva.salon_direccion) partes.push(reserva.salon_direccion);
    if (reserva.localidad) partes.push(reserva.localidad);
    if (reserva.provincia) partes.push(reserva.provincia);
    return partes.join(', ') || 'Dirección no disponible';
  };

  // Obtener badge de estado
  const getEstadoBadge = (estado) => {
    const styles = {
      'pendiente_confirmacion': 'bg-orange-100 text-orange-800 border-orange-200',
      'sena_pagada': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'pagada': 'bg-green-100 text-green-800 border-green-200',
      'confirmada': 'bg-blue-100 text-blue-800 border-blue-200',
      'completada': 'bg-purple-100 text-purple-800 border-purple-200',
      'pendiente': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'expirada': 'bg-gray-100 text-gray-800 border-gray-200',
      'pago_fallido': 'bg-red-100 text-red-800 border-red-200',
      'cancelada': 'bg-red-100 text-red-800 border-red-200'
    };

    const nombres = {
      'pendiente_pago': '⏳ Pendiente de Pago',
      'sena_pagada': '💰 Seña Pagada',
      'pagada': '✅ Pagada',
      'confirmada': '✓ Confirmada',
      'completada': '🎉 Completada',
      'pendiente': 'Pendiente',
      'expirada': '⏰ Expirada',
      'pago_fallido': '❌ Pago Fallido',
      'cancelada': '✕ Cancelada'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${styles[estado] || 'bg-gray-100 text-gray-800'}`}>
        {nombres[estado] || estado}
      </span>
    );
  };

  // Obtener imagen del salón
  const getImagenSalon = () => {
    if (reserva.imagen_principal) {
      if (reserva.imagen_principal.startsWith('http')) {
        return reserva.imagen_principal;
      }
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      return `${API_BASE}/uploads/salones/${reserva.imagen_principal}`;
    }
    return 'https://images.unsplash.com/photo-1519167758481-83f29da8a1c4?w=400';
  };

  // Manejar envío de reseña
  const handleSubmitResena = async (resenaData) => {
    try {
      if (resenaExistente) {
        await actualizarResena(resenaExistente.id, resenaData);
      } else {
        await crearResena(resenaData);
      }
      setShowResenaModal(false);
      refetchResena();
      showToast(resenaExistente ? 'Reseña actualizada exitosamente' : 'Reseña publicada exitosamente', 'success');
    } catch (error) {
      showToast(error.message || 'Error al guardar la reseña', 'error');
    }
  };

  // 🆕 Función para descargar el PDF
  const handleDescargar = async () => {
    setDescargando(true);
    setMensaje(null);

    try {
      await reservasApi.descargarComprobantePDF(reserva.id);
      setMensaje({
        tipo: 'success',
        texto: '✅ Comprobante descargado exitosamente'
      });
      setTimeout(() => setMensaje(null), 5000);
    } catch (error) {
      setMensaje({
        tipo: 'error',
        texto: `❌ ${error.message || 'Error al descargar. Intenta nuevamente'}`
      });
      setTimeout(() => setMensaje(null), 5000);
    } finally {
      setDescargando(false);
    }
  };

  // 🆕 Función para re-enviar por email
  const handleReenviar = async () => {
    setEnviando(true);
    setMensaje(null);

    try {
      const result = await reservasApi.reenviarComprobante(reserva.id);
      setMensaje({
        tipo: 'success',
        texto: `✅ ${result.message || 'Comprobante enviado a tu email'}`
      });
      setTimeout(() => setMensaje(null), 5000);
    } catch (error) {
      setMensaje({
        tipo: 'error',
        texto: `❌ ${error.message || 'Error al enviar. Intenta nuevamente'}`
      });
      setTimeout(() => setMensaje(null), 5000);
    } finally {
      setEnviando(false);
    }
  };

  // 🆕 Función para ir a página de pago ficticio
  const handleAbrirPago = () => {
    navigate(`/pago-ficticio/${reserva.id}`);
  };

  // Botones de acción según el estado
  const getActionButtons = (estado) => {

    if (estado === 'pendiente_confirmacion') {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
          <span className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">
            ⏳ Esperando confirmación del propietario
          </span>
        </div>
      );
    }
    // Para reservas pendientes de pago
    if (estado === 'pendiente_pago') {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleAbrirPago}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-semibold"
          >
            💳 Completar Pago
          </button>
          <button
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
        </div>
      );
    }

    // Para reservas con seña pagada
    if (estado === 'sena_pagada') {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleAbrirPago}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-semibold"
          >
            💰 Pagar Restante
          </button>
          <button
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
        </div>
      );
    }

    // Para reservas pendientes de aprobación del propietario (modo manual)
    if (estado === 'pendiente') {
      return (
        <div className="flex flex-col gap-3">
          <div className="px-4 py-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-900">
              <span className="font-semibold">⏳ Pendiente de Aprobación</span><br />
              <span className="text-xs">El propietario debe aprobar tu reserva antes de proceder con el pago.</span>
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/salones/${reserva.salon_id}`)}
              className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
            >
              Ver Salón
            </button>
          </div>
        </div>
      );
    } else if (estado === 'confirmada' || estado === 'pagada') {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
          <button
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm"
            onClick={() => openChat(reserva.salon_id)}
          >
            Contactar
          </button>
        </div>
      );
    } else if (estado === 'completada') {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate(`/salones/${reserva.salon_id}`)}
            className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
          >
            Ver Salón
          </button>
          {puedeResenar && !yaReseno ? (
            <button
              onClick={() => setShowResenaModal(true)}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm"
              disabled={submitting}
            >
              Escribir Reseña
            </button>
          ) : yaReseno ? (
            <button
              onClick={() => setShowResenaModal(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              disabled={submitting}
            >
              Ver/Editar Reseña
            </button>
          ) : null}
        </div>
      );
    } else {
      // cancelada, expirada, pago_fallido
      return (
        <button
          onClick={() => navigate(`/salones/${reserva.salon_id}`)}
          className="px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors text-sm"
        >
          Ver Salón
        </button>
      );
    }
  };

  return (
    <>
      <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
        <div className="flex items-start space-x-4">
          <img
            src={getImagenSalon()}
            alt={reserva.salon_nombre}
            className="w-24 h-20 object-cover rounded-lg"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1519167758481-83f29da8a1c4?w=400';
            }}
          />

          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {reserva.salon_nombre}
                </h3>
                {getEstadoBadge(reserva.estado)}
              </div>
              <div className="text-right">
                <div className="flex items-center text-2xl font-bold text-emerald-600">
                  <DollarSign className="w-5 h-5" />
                  {parseFloat(reserva.precio_total).toLocaleString('es-AR')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600 mb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 flex-shrink-0" />
                <span>{formatearFecha(reserva.fecha_evento)}</span>
              </div>

              {reserva.hora_inicio && (
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>
                    {formatearHora(reserva.hora_inicio)}
                    {reserva.hora_fin && ` - ${formatearHora(reserva.hora_fin)}`}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-start space-x-2 text-sm text-gray-600 mb-4">
              <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{formatearDireccion()}</span>
            </div>

            {/* 🆕 ALERTA DE TIEMPO LÍMITE PARA PAGO */}
            {reserva.estado === 'sena_pagada' && reserva.fecha_limite_pago_completo && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-yellow-900 text-sm">
                      ⚠️ Completa el pago antes del {new Date(reserva.fecha_limite_pago_completo)
                        .toLocaleDateString('es-AR', {
                          day: 'numeric',
                          month: 'long',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      Si no completas el pago, tu reserva será cancelada automáticamente
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 🆕 SECCIÓN DE COMPROBANTE */}
            {puedeDescargarComprobante && (
              <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  <h4 className="font-semibold text-emerald-900 text-sm">Comprobante Disponible</h4>
                </div>

                {/* Mensaje de estado */}
                {mensaje && (
                  <div className={`mb-3 p-2 rounded-lg flex items-start gap-2 text-sm ${mensaje.tipo === 'success'
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                    }`}>
                    {mensaje.tipo === 'success' ? (
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <span className={mensaje.tipo === 'success' ? 'text-green-800' : 'text-red-800'}>
                      {mensaje.texto}
                    </span>
                  </div>
                )}

                {/* Botones de comprobante */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleDescargar}
                    disabled={descargando}
                    className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 
                             disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm 
                             font-medium rounded-lg transition-colors"
                  >
                    {descargando ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Descargando...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Descargar PDF</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleReenviar}
                    disabled={enviando}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 
                             disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm 
                             font-medium rounded-lg transition-colors"
                  >
                    {enviando ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4" />
                        <span>Enviar por Email</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-emerald-700 mt-2">
                  💡 Guarda tu comprobante para presentarlo el día del evento
                </p>
              </div>
            )}

            {/* Botones de acción normales */}
            <div className="flex items-center justify-end">
              {getActionButtons(reserva.estado)}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de reseña */}
      <ResenaModal
        isOpen={showResenaModal}
        onClose={() => setShowResenaModal(false)}
        onSubmit={handleSubmitResena}
        resenaExistente={resenaExistente}
        salonNombre={reserva.salon_nombre}
      />

      {/* Modal de pago removido - ahora usa página de pago ficticio */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </>
  );
};

export default ReservationCard;