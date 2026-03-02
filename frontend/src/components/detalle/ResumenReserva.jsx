export default function ResumenReserva({
  salon,
  fechaEvento,
  horario,
  precioTotal,
  serviciosAdicionales,
  availableServices,
  onToggleService,
  onConfirm,
  loading,
  error
}) {

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calcularDuracion = () => {
    if (!horario) return '';
    const inicio = new Date(`2000-01-01T${horario.inicio}`);
    const fin = new Date(`2000-01-01T${horario.fin}`);
    const diffHoras = (fin - inicio) / (1000 * 60 * 60);
    return `${diffHoras} hora${diffHoras > 1 ? 's' : ''}`;
  };

  // Calcular totales
  const precioOriginalTurno = horario?.precio ? parseFloat(horario.precio) : 0;
  const tieneDescuento = horario?.descuento_porcentaje && horario.descuento_porcentaje > 0;
  const precioBase = tieneDescuento
    ? parseFloat(horario.precio_con_descuento || (precioOriginalTurno - (precioOriginalTurno * horario.descuento_porcentaje / 100)))
    : precioOriginalTurno;
  const precioExtension = horario?.precio_extension || 0;
  const totalServicios = (serviciosAdicionales || []).reduce(
    (sum, s) => sum + parseFloat(s.precio_adicional || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Detalles del salón */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-800 mb-3">Detalles del salón</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Nombre:</span>
            <span className="font-medium">{salon?.nombre}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Ubicación:</span>
            <span className="font-medium">{salon?.direccion}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Capacidad:</span>
            <span className="font-medium">{salon?.capacidad} personas</span>
          </div>
        </div>
      </div>

      {/* Detalles de la reserva */}
      <div className="bg-emerald-50 rounded-lg p-4">
        <h4 className="font-medium text-emerald-800 mb-3">Detalles de tu reserva</h4>
        <div className="space-y-2 text-sm">
          {horario?.nombre && (
            <div className="flex justify-between">
              <span className="text-emerald-700">Turno:</span>
              <span className="font-medium text-emerald-800">
                {horario.nombre}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-emerald-700">Fecha:</span>
            <span className="font-medium text-emerald-800">
              {formatearFecha(fechaEvento)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-emerald-700">Horario:</span>
            <span className="font-medium text-emerald-800">
              {horario?.hora_inicio || horario?.inicio} - {horario?.hora_fin || horario?.fin}
            </span>
          </div>
          {horario?.horas_extension > 0 && (
            <div className="flex justify-between bg-blue-100 rounded px-2 py-1 -mx-2">
              <span className="text-blue-700">+ Extensión:</span>
              <span className="font-medium text-blue-800">
                {horario.horas_extension} hora{horario.horas_extension > 1 ? 's' : ''} adicional{horario.horas_extension > 1 ? 'es' : ''}
              </span>
            </div>
          )}
        </div>
      </div>
      {/* Selección de Servicios Adicionales */}
      {availableServices && availableServices.length > 0 && (
        <div className="bg-white border rounded-lg p-4">
          <h4 className="font-medium text-gray-800 mb-3">Persinaliza tu experiencia</h4>
          <p className="text-sm text-gray-600 mb-3">Añade servicios extra a tu reserva:</p>
          <div className="space-y-2">
            {availableServices.map(servicio => {
              const esSeleccionado = (serviciosAdicionales || []).some(s => s.id === servicio.id);
              return (
                <label key={servicio.id} className={`flex items-center justify-between cursor-pointer p-3 rounded-lg border transition-all ${esSeleccionado ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-gray-200 hover:border-emerald-300'
                  }`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${esSeleccionado ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-gray-300'
                      }`}>
                      {esSeleccionado && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    {/* Input oculto pero accesible */}
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={esSeleccionado}
                      onChange={() => onToggleService && onToggleService(servicio)}
                    />
                    <div>
                      <p className="font-medium text-gray-900">{servicio.nombre}</p>
                      {servicio.descripcion && <p className="text-xs text-gray-500">{servicio.descripcion}</p>}
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${esSeleccionado ? 'text-emerald-700' : 'text-gray-500'}`}>
                    + ${parseFloat(servicio.precio_adicional).toLocaleString('es-AR')}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Resumen de costos */}
      <div className="border rounded-lg p-4">
        <h4 className="font-medium text-gray-800 mb-3">Resumen de costos</h4>
        <div className="space-y-2 text-sm">
          {tieneDescuento ? (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600">Precio del turno</span>
                <span className="line-through text-gray-400">${precioOriginalTurno.toLocaleString('es-AR')}</span>
              </div>
              <div className="flex justify-between text-orange-600">
                <span className="flex items-center gap-1">
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">-{horario.descuento_porcentaje}%</span>
                  Descuento aplicado
                </span>
                <span className="font-semibold">${Math.round(precioBase).toLocaleString('es-AR')}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between">
              <span className="text-gray-600">Precio base del turno</span>
              <span>${precioBase.toLocaleString('es-AR')}</span>
            </div>
          )}

          {horario?.horas_extension > 0 && (
            <div className="flex justify-between text-blue-700">
              <span>Extensión ({horario.horas_extension}h)</span>
              <span>+ ${precioExtension.toLocaleString('es-AR')}</span>
            </div>
          )}

          {/* Servicios adicionales */}
          {serviciosAdicionales && serviciosAdicionales.length > 0 && (
            <div className="border-t pt-2 mt-2">
              <p className="font-medium text-gray-700 mb-2">Servicios adicionales:</p>
              {serviciosAdicionales.map(servicio => (
                <div key={servicio.id} className="flex justify-between text-emerald-700 pl-2">
                  <span>• {servicio.nombre}</span>
                  <span>+ ${parseFloat(servicio.precio_adicional).toLocaleString('es-AR')}</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t pt-2 mt-2">
            <div className="flex justify-between font-semibold text-lg">
              <span>Total:</span>
              <span className={tieneDescuento ? 'text-orange-600' : 'text-emerald-600'}>
                ${precioTotal?.toLocaleString('es-AR')}
              </span>
            </div>
            {tieneDescuento && (
              <p className="text-xs text-orange-500 text-right mt-1">
                Ahorrás ${Math.round(precioOriginalTurno - precioBase).toLocaleString('es-AR')} con el descuento
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Términos y condiciones */}
      <div className="bg-yellow-50 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <div className="text-sm">
            <p className="font-medium text-yellow-800 mb-1">Términos importantes:</p>
            <ul className="text-yellow-700 space-y-1">
              <li>• Tu reserva estará pendiente hasta ser confirmada por el propietario</li>
              <li>• Recibirás una notificación cuando sea confirmada o rechazada</li>
              <li>• Las políticas de cancelación pueden variar según el salón</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-700 text-sm font-medium">
              Error: {error}
            </p>
          </div>
        </div>
      )}

      {/* Botón de confirmación */}
      <div className="pt-4">
        <button
          onClick={onConfirm}
          disabled={loading}
          className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Confirmando reserva...</span>
            </div>
          ) : (
            'Confirmar Reserva'
          )}
        </button>
      </div>

      {/* Información adicional */}
      <div className="text-xs text-gray-500 text-center">
        Al confirmar tu reserva, aceptas nuestros términos de servicio y política de privacidad.
      </div>
    </div>
  );
}