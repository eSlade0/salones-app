import { useState } from 'react';
import { Clock, DollarSign, Plus } from 'lucide-react';

export default function SelectorTurnos({
  turnosDisponibles,
  loading,
  error,
  onTurnoSelect,
  selectedTurno,
  horasExtension,
  onHorasExtensionChange
}) {

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando turnos disponibles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error al cargar turnos</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!turnosDisponibles || turnosDisponibles.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No hay turnos disponibles
        </h3>
        <p className="text-gray-600">
          No hay turnos configurados para esta fecha. Intenta seleccionar otra fecha.
        </p>
      </div>
    );
  }

  const turnosDisponiblesActivos = turnosDisponibles.filter(t => t.disponible);

  if (turnosDisponiblesActivos.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Todos los turnos están ocupados
        </h3>
        <p className="text-gray-600">
          Todos los turnos ya están reservados para esta fecha.
          Intenta seleccionar otra fecha.
        </p>
      </div>
    );
  }

  const calcularPrecioTotal = (turno, horas) => {
    const precioBase = turno.precio_con_descuento
      ? parseFloat(turno.precio_con_descuento)
      : parseFloat(turno.precio);
    let total = precioBase;
    if (horas > 0 && turno.precio_extension) {
      total += parseFloat(turno.precio_extension) * horas;
    }
    return total.toFixed(2);
  };

  const TurnoCard = ({ turno }) => {
    const isSelected = selectedTurno && selectedTurno.id === turno.id;
    const precioTotal = calcularPrecioTotal(
      turno,
      isSelected ? horasExtension : 0
    );

    return (
      <div
        className={`
          border-2 rounded-lg p-4 cursor-pointer transition-all
          ${isSelected
            ? 'border-emerald-500 bg-emerald-50'
            : turno.disponible
              ? 'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
              : 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
          }
        `}
        onClick={() => turno.disponible && onTurnoSelect(turno)}
      >
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 text-lg">{turno.nombre}</h4>
            <div className="flex items-center text-gray-600 text-sm mt-1">
              <Clock className="w-4 h-4 mr-1" />
              <span>{turno.hora_inicio} - {turno.hora_fin}</span>
            </div>
          </div>
          <div className="text-right">
            {turno.descuento_porcentaje ? (
              <>
                <div className="flex items-center gap-1.5 justify-end">
                  <span className="text-sm text-gray-400 line-through">
                    ${parseFloat(turno.precio).toFixed(2)}
                  </span>
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    -{turno.descuento_porcentaje}%
                  </span>
                </div>
                <div className="flex items-center text-orange-600 font-semibold text-xl">
                  <DollarSign className="w-5 h-5" />
                  <span>{precioTotal}</span>
                </div>
              </>
            ) : (
              <div className="flex items-center text-emerald-600 font-semibold text-xl">
                <DollarSign className="w-5 h-5" />
                <span>{precioTotal}</span>
              </div>
            )}
            {isSelected && horasExtension > 0 && (
              <span className="text-xs text-gray-600">
                (+${turno.precio_extension}/h × {horasExtension})
              </span>
            )}
          </div>
        </div>

        {turno.es_extendible && isSelected && (
          <div className="mt-4 pt-4 border-t border-emerald-200">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">
                Horas de extensión
              </label>
              <span className="text-xs text-gray-500">
                Máx: {turno.horas_extension_max}h
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (horasExtension > 0) {
                    onHorasExtensionChange(horasExtension - 1);
                  }
                }}
                disabled={horasExtension === 0}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>

              <div className="flex-1 text-center">
                <span className="text-2xl font-semibold text-gray-900">{horasExtension}</span>
                <span className="text-sm text-gray-600 ml-1">hora{horasExtension !== 1 ? 's' : ''}</span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (horasExtension < turno.horas_extension_max) {
                    onHorasExtensionChange(horasExtension + 1);
                  }
                }}
                disabled={horasExtension >= turno.horas_extension_max}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {turno.es_extendible && !isSelected && (
          <div className="mt-3 bg-blue-50 rounded-lg p-2">
            <p className="text-xs text-blue-700">
              <span className="font-medium">Extendible:</span> +${turno.precio_extension}/hora
              (máx {turno.horas_extension_max}h)
            </p>
          </div>
        )}

        {!turno.disponible && (
          <div className="mt-3 bg-red-50 rounded-lg p-2">
            <p className="text-xs text-red-700 font-medium">
              No disponible (ya reservado)
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 rounded-lg p-4">
        <p className="text-blue-800 text-sm">
          <strong>Selecciona un turno:</strong> Los precios mostrados incluyen el turno completo.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {turnosDisponiblesActivos.map((turno) => (
          <TurnoCard key={turno.id} turno={turno} />
        ))}
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <svg className="w-5 h-5 text-blue-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-sm text-gray-600">
            <p><strong>¿Cómo funciona?</strong></p>
            <ul className="mt-2 space-y-1 list-disc list-inside">
              <li>Selecciona el turno que prefieras</li>
              <li>Si el turno es extendible, puedes agregar horas adicionales</li>
              <li>El precio total se calcula automáticamente</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}