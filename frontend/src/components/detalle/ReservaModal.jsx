import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { useReservas } from '../../hooks/useReservas';
import { useTurnosDisponibles } from '../../hooks/useTurnos';
import CalendarioReserva from './CalendarioReserva';
import SelectorTurnos from "../owner/salon/SelectorTurnos";
import ResumenReserva from './ResumenReserva';
// CheckoutMP removido - se usa redirección a pago ficticio

export default function ReservaModal({ salon, isOpen, onClose, serviciosAdicionales }) {
  const { user } = useContext(AuthContext);
  const { crearReserva, loading: creatingReserva, error: reservaError } = useReservas();
  const { turnosDisponibles, loading: loadingTurnos, error: turnosError, fetchTurnosDisponibles } = useTurnosDisponibles(salon?.id);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTurno, setSelectedTurno] = useState(null);
  const [horasExtension, setHorasExtension] = useState(0);
  const [reservaData, setReservaData] = useState(null);
  const [reservaCreada, setReservaCreada] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedDate(null);
      setSelectedTurno(null);
      setHorasExtension(0);
      setReservaData(null);
      setReservaCreada(null);
      setSuccess(false);
      setShowCheckout(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedDate && salon?.id) {
      console.log('🔍 Fetching turnos for date:', selectedDate);
      console.log('🔍 Salon ID:', salon.id);
      fetchTurnosDisponibles(selectedDate);
    }
  }, [selectedDate, salon?.id, fetchTurnosDisponibles]);

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTurno(null);
    setHorasExtension(0);
    setStep(2);
  };

  const handleTurnoSelect = (turno) => {
    setSelectedTurno(turno);

    // Calcular total de servicios adicionales
    const totalServiciosAdicionales = (serviciosAdicionales || []).reduce(
      (sum, s) => sum + parseFloat(s.precio_adicional || 0),
      0
    );

    // Calcular precio total
    let precioTotal = parseFloat(turno.precio);
    if (horasExtension > 0 && turno.precio_extension) {
      precioTotal += parseFloat(turno.precio_extension) * horasExtension;
    }
    precioTotal += totalServiciosAdicionales;

    setReservaData({
      salon_id: salon.id,
      turno_id: turno.id,
      fecha_evento: selectedDate,
      hora_inicio: turno.hora_inicio,
      hora_fin: turno.hora_fin,
      precio_total: precioTotal,
      horas_extension: horasExtension,
      precio_extension: horasExtension > 0 ? parseFloat(turno.precio_extension) * horasExtension : 0,
      estado: 'pendiente_pago',
      servicios_adicionales: (serviciosAdicionales || []).map(s => ({
        servicio_id: s.id,
        nombre: s.nombre,
        precio: parseFloat(s.precio_adicional)
      }))
    });

    setStep(3);
  };

  useEffect(() => {
    if (selectedTurno && horasExtension >= 0) {
      // Calcular total de servicios adicionales
      const totalServiciosAdicionales = (serviciosAdicionales || []).reduce(
        (sum, s) => sum + parseFloat(s.precio_adicional || 0),
        0
      );

      // Calcular precio total
      let precioTotal = parseFloat(selectedTurno.precio);
      if (horasExtension > 0 && selectedTurno.precio_extension) {
        precioTotal += parseFloat(selectedTurno.precio_extension) * horasExtension;
      }
      precioTotal += totalServiciosAdicionales;

      setReservaData({
        salon_id: salon.id,
        turno_id: selectedTurno.id,
        fecha_evento: selectedDate,
        hora_inicio: selectedTurno.hora_inicio,
        hora_fin: selectedTurno.hora_fin,
        precio_total: precioTotal,
        horas_extension: horasExtension,
        precio_extension: horasExtension > 0 ? parseFloat(selectedTurno.precio_extension) * horasExtension : 0,
        estado: 'pendiente_pago',
        servicios_adicionales: (serviciosAdicionales || []).map(s => ({
          servicio_id: s.id,
          nombre: s.nombre,
          precio: parseFloat(s.precio_adicional)
        }))
      });
    }
  }, [horasExtension, selectedTurno, selectedDate, salon?.id, serviciosAdicionales]);

  const handleConfirmReserva = async () => {
    try {
      const resultado = await crearReserva(reservaData);
      setReservaCreada(resultado.reserva);

      // 🔹 Verificar el modo de reserva y estado de pago
      const esPendienteAprobacion = resultado.reserva.estado === 'pendiente';

      if (esPendienteAprobacion || resultado.reserva.estado_pago === 'pagado') {
        // Reservas manuales (pendientes) o ya pagadas: mostrar mensaje de éxito
        setSuccess(true);
        setStep(4);
      } else {
        // Reservas automáticas (ahora nacen pendiente_pago): redirigir a pago
        navigate(`/pago-ficticio/${resultado.reserva.id}`);
        onClose(); // Cerrar el modal
      }
    } catch (error) {
      console.error('Error al crear reserva:', error);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setSelectedTurno(null);
      setHorasExtension(0);
    } else if (step === 3) {
      setStep(2);
      setReservaData(null);
    }
  };

  const handleClose = () => {
    setStep(1);
    setSelectedDate(null);
    setSelectedTurno(null);
    setHorasExtension(0);
    setReservaData(null);
    setReservaCreada(null);
    setSuccess(false);
    setShowCheckout(false);
    onClose();
  };

  const handlePagoExitoso = () => {
    setSuccess(true);
    setShowCheckout(false);
  };

  const handleCerrarCheckout = () => {
    handleClose();
  };

  if (!isOpen) return null;

  if (showCheckout && reservaCreada) {
    return (
      <CheckoutMP
        reserva={{
          ...reservaCreada,
          salon_nombre: salon.nombre,
          fecha_evento: selectedDate,
          hora_inicio: selectedTurno?.hora_inicio,
          hora_fin: selectedTurno?.hora_fin
        }}
        onClose={handleCerrarCheckout}
        onSuccess={handlePagoExitoso}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              {success ? '¡Reserva Exitosa!' : 'Reservar Salón'}
            </h2>
            <p className="text-gray-600 mt-1">{salon?.nombre}</p>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 text-xl">
            ✕
          </button>
        </div>

        <div className="p-6">
          {!user ? (
            <div className="text-center py-8">
              <div className="mb-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Inicia sesión para reservar
              </h3>
              <p className="text-gray-600 mb-6">
                Necesitas tener una cuenta para poder hacer una reserva
              </p>
              <div className="space-x-3">
                <button onClick={handleClose} className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    handleClose();
                    window.location.href = '/login';
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Iniciar Sesión
                </button>
              </div>
            </div>
          ) : success ? (
            <div className="text-center py-8">
              <div className="mb-4">
                <svg className="mx-auto h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {reservaCreada?.estado === 'pendiente'
                  ? '¡Solicitud de reserva enviada!'
                  : reservaCreada?.estado_pago === 'pagado'
                    ? '¡Reserva confirmada exitosamente!'
                    : '¡Pago completado exitosamente!'}
              </h3>
              <p className="text-gray-600 mb-6">
                {reservaCreada?.estado === 'pendiente'
                  ? 'Tu solicitud ha sido enviada al propietario. Recibirás un email cuando sea aprobada para proceder con el pago.'
                  : reservaCreada?.estado_pago === 'pagado'
                    ? 'Tu reserva ha sido confirmada automáticamente. Recibirás un email de confirmación.'
                    : 'Tu reserva ha sido pagada. El propietario la revisará pronto.'}
              </p>
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="text-sm text-gray-600 space-y-1">
                  {selectedTurno?.nombre && <p><strong>Turno:</strong> {selectedTurno.nombre}</p>}
                  <p><strong>Fecha:</strong> {new Date(selectedDate).toLocaleDateString('es-ES')}</p>
                  <p><strong>Horario:</strong> {selectedTurno?.hora_inicio} - {selectedTurno?.hora_fin}</p>
                  {horasExtension > 0 && (
                    <p><strong>Extensión:</strong> +{horasExtension} hora{horasExtension > 1 ? 's' : ''}</p>
                  )}
                  <p><strong>Total:</strong> ${reservaData?.precio_total}</p>
                </div>
              </div>

              {/* Mensaje específico según el estado */}
              {reservaCreada?.estado === 'pendiente' ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-yellow-800">
                    ⏳ <strong>Pendiente de aprobación:</strong> El propietario revisará tu solicitud y te notificaremos por email cuando puedas proceder con el pago.
                  </p>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-emerald-800">
                    ✅ Recibirás un email de confirmación con el comprobante en PDF
                  </p>
                </div>
              )}
              <button onClick={handleClose} className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                Cerrar
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center mb-6">
                <div className="flex items-center space-x-4">
                  {[1, 2, 3].map((num) => (
                    <React.Fragment key={num}>
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${step >= num ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-600'
                        }`}>
                        {num}
                      </div>
                      {num < 3 && <div className={`w-12 h-1 ${step > num ? 'bg-emerald-600' : 'bg-gray-200'}`}></div>}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {step === 1 && (
                <div>
                  <h3 className="text-lg font-medium mb-4">Selecciona una fecha</h3>
                  <CalendarioReserva
                    onDateSelect={handleDateSelect}
                    selectedDate={selectedDate}
                    salonId={salon?.id}
                  />
                </div>
              )}

              {step === 2 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">Selecciona un turno</h3>
                    <button onClick={handleBack} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
                      ← Cambiar fecha
                    </button>
                  </div>
                  <p className="text-gray-600 mb-4">
                    Fecha: {new Date(selectedDate).toLocaleDateString('es-ES')}
                  </p>
                  <SelectorTurnos
                    turnosDisponibles={turnosDisponibles}
                    loading={loadingTurnos}
                    error={turnosError}
                    onTurnoSelect={handleTurnoSelect}
                    selectedTurno={selectedTurno}
                    horasExtension={horasExtension}
                    onHorasExtensionChange={setHorasExtension}
                  />
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">Confirma tu reserva</h3>
                    <button onClick={handleBack} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
                      ← Cambiar turno
                    </button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-800">
                      <strong>💳 Siguiente paso:</strong> Después de confirmar, podrás elegir tu forma de pago
                    </p>
                  </div>

                  <ResumenReserva
                    salon={salon}
                    fechaEvento={selectedDate}
                    horario={{
                      ...selectedTurno,
                      horas_extension: horasExtension,
                      precio_extension: horasExtension > 0 ? parseFloat(selectedTurno.precio_extension) * horasExtension : 0
                    }}
                    precioTotal={reservaData?.precio_total}
                    serviciosAdicionales={serviciosAdicionales}
                    onConfirm={handleConfirmReserva}
                    loading={creatingReserva}
                    error={reservaError}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}