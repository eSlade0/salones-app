import { useState, useEffect } from 'react';
import { DollarSign, CreditCard, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { pagosApi } from '../../api/pagosApi';

const CheckoutMP = ({ reserva, onClose, onSuccess }) => {
  const [opcionesPago, setOpcionesPago] = useState(null);
  const [tipoPagoSeleccionado, setTipoPagoSeleccionado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarOpcionesPago();
  }, [reserva.id]);

  const cargarOpcionesPago = async () => {
    try {
      setLoading(true);
      const opciones = await pagosApi.obtenerOpcionesPago(reserva.id);
      setOpcionesPago(opciones);
      
      // Pre-seleccionar opción según contexto
      if (opciones.debeTotal) {
        setTipoPagoSeleccionado('total');
      } else if (opciones.puedeSeñar) {
        setTipoPagoSeleccionado('seña');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePagar = async () => {
    if (!tipoPagoSeleccionado) {
      setError('Selecciona una opción de pago');
      return;
    }

    try {
      setProcesando(true);
      setError(null);

      const { preferenceId, initPoint } = await pagosApi.crearPreferenciaPago(
        reserva.id,
        tipoPagoSeleccionado
      );

      // Redirigir a Mercado Pago
      window.location.href = initPoint;

    } catch (err) {
      setError(err.message);
      setProcesando(false);
    }
  };

  const calcularMonto = () => {
    if (!opcionesPago) return 0;
    
    if (tipoPagoSeleccionado === 'seña') {
      return opcionesPago.montoSeña;
    } else if (tipoPagoSeleccionado === 'restante') {
      return opcionesPago.montoRestante;
    } else {
      return opcionesPago.precioTotal;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="text-center mt-4 text-gray-600">Cargando opciones de pago...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-emerald-600 text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="w-6 h-6" />
              <h2 className="text-2xl font-bold">Completar Pago</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-emerald-700 rounded-full p-2"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Info de la reserva */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">Reserva: {reserva.salon_nombre}</h3>
            <p className="text-sm text-gray-600">
              Fecha: {new Date(reserva.fecha_evento).toLocaleDateString('es-AR')}
            </p>
            <p className="text-sm text-gray-600">
              Horario: {reserva.hora_inicio} - {reserva.hora_fin}
            </p>
          </div>

          {/* Mensaje de días hasta el evento */}
          {opcionesPago && (
            <div className={`p-4 rounded-lg mb-6 flex items-start gap-3 ${
              opcionesPago.requierePagoCompleto 
                ? 'bg-orange-50 border border-orange-200' 
                : 'bg-blue-50 border border-blue-200'
            }`}>
              <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                opcionesPago.requierePagoCompleto ? 'text-orange-600' : 'text-blue-600'
              }`} />
              <div>
                <p className={`font-semibold ${
                  opcionesPago.requierePagoCompleto ? 'text-orange-800' : 'text-blue-800'
                }`}>
                  {opcionesPago.diasHastaEvento} días hasta el evento
                </p>
                <p className={`text-sm ${
                  opcionesPago.requierePagoCompleto ? 'text-orange-700' : 'text-blue-700'
                }`}>
                  {opcionesPago.requierePagoCompleto 
                    ? 'Se requiere pago completo para reservas con menos de 10 días de anticipación'
                    : 'Puedes elegir pagar una seña o el total completo'}
                </p>
              </div>
            </div>
          )}

          {/* Opciones de pago */}
          <div className="space-y-4 mb-6">
            <h3 className="font-semibold text-gray-800">Selecciona una opción:</h3>

            {/* Opción: Pagar Seña */}
            {opcionesPago?.puedeSeñar && (
              <button
                onClick={() => setTipoPagoSeleccionado('seña')}
                className={`w-full p-4 rounded-lg border-2 transition-all ${
                  tipoPagoSeleccionado === 'seña'
                    ? 'border-emerald-600 bg-emerald-50'
                    : 'border-gray-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        tipoPagoSeleccionado === 'seña'
                          ? 'border-emerald-600 bg-emerald-600'
                          : 'border-gray-300'
                      }`}>
                        {tipoPagoSeleccionado === 'seña' && (
                          <CheckCircle className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <span className="font-semibold text-gray-800">
                        Pagar Seña ({opcionesPago.montoSeña && 
                          ((opcionesPago.montoSeña / opcionesPago.precioTotal) * 100).toFixed(0)}%)
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 ml-7">
                      Pagas ahora y tienes 3 días para completar el pago restante
                    </p>
                    <div className="flex items-center gap-2 mt-2 ml-7">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-xs text-gray-500">
                        Fecha límite para completar: {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
                          .toLocaleDateString('es-AR')}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-emerald-600">
                      ${opcionesPago.montoSeña?.toLocaleString('es-AR')}
                    </div>
                  </div>
                </div>
              </button>
            )}

            {/* Opción: Pagar Total */}
            <button
              onClick={() => setTipoPagoSeleccionado('total')}
              className={`w-full p-4 rounded-lg border-2 transition-all ${
                tipoPagoSeleccionado === 'total'
                  ? 'border-emerald-600 bg-emerald-50'
                  : 'border-gray-200 hover:border-emerald-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      tipoPagoSeleccionado === 'total'
                        ? 'border-emerald-600 bg-emerald-600'
                        : 'border-gray-300'
                    }`}>
                      {tipoPagoSeleccionado === 'total' && (
                        <CheckCircle className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <span className="font-semibold text-gray-800">
                      Pagar Total Completo
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 ml-7">
                    Paga el monto completo ahora y asegura tu reserva
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-600">
                    ${opcionesPago?.precioTotal.toLocaleString('es-AR')}
                  </div>
                </div>
              </div>
            </button>

            {/* Opción: Pagar Restante (si ya pagó seña) */}
            {opcionesPago?.estadoReserva === 'sena_pagada' && (
              <button
                onClick={() => setTipoPagoSeleccionado('restante')}
                className={`w-full p-4 rounded-lg border-2 transition-all ${
                  tipoPagoSeleccionado === 'restante'
                    ? 'border-emerald-600 bg-emerald-50'
                    : 'border-gray-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        tipoPagoSeleccionado === 'restante'
                          ? 'border-emerald-600 bg-emerald-600'
                          : 'border-gray-300'
                      }`}>
                        {tipoPagoSeleccionado === 'restante' && (
                          <CheckCircle className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <span className="font-semibold text-gray-800">
                        Completar Pago Restante
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 ml-7">
                      Ya pagaste ${opcionesPago.montoPagado.toLocaleString('es-AR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-emerald-600">
                      ${opcionesPago.montoRestante.toLocaleString('es-AR')}
                    </div>
                  </div>
                </div>
              </button>
            )}
          </div>

          {/* Resumen */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Monto a pagar ahora:</span>
              <span className="text-2xl font-bold text-emerald-600">
                ${calcularMonto().toLocaleString('es-AR')}
              </span>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={procesando}
            >
              Cancelar
            </button>
            <button
              onClick={handlePagar}
              disabled={!tipoPagoSeleccionado || procesando}
              className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 
                       disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {procesando ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <DollarSign className="w-5 h-5" />
                  <span>Proceder al Pago</span>
                </>
              )}
            </button>
          </div>

          {/* Info adicional */}
          <div className="mt-6 text-center text-xs text-gray-500">
            <p>Serás redirigido a Mercado Pago para completar el pago de forma segura</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutMP;