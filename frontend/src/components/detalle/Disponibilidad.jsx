import { useState, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import ReservaModal from './ReservaModal';

export default function Disponibilidad({ salonId, salon, serviciosAdicionales }) {
  const { user } = useContext(AuthContext);
  const [showReservaModal, setShowReservaModal] = useState(false);

  const handleReservarClick = () => {
    setShowReservaModal(true);
  };

  // Calcular total de servicios adicionales
  const totalServiciosAdicionales = serviciosAdicionales?.reduce(
    (sum, servicio) => sum + parseFloat(servicio.precio_adicional || 0),
    0
  ) || 0;

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">
          Disponibilidad y Reserva
        </h3>

        {/* Información de precios */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Precio por turno desde:</span>
            {salon?.descuento_activo && salon?.descuento_porcentaje > 0 ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400 line-through">
                  ${salon?.precio_base || 'Consultar'}
                </span>
                <span className="text-xl font-semibold text-orange-600">
                  ${Math.round(salon.precio_base - (salon.precio_base * salon.descuento_porcentaje / 100)).toLocaleString('es-AR')}
                </span>
                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  -{salon.descuento_porcentaje}%
                </span>
              </div>
            ) : (
              <span className="text-xl font-semibold text-emerald-600">
                ${salon?.precio_base || 'Consultar'}
              </span>
            )}
          </div>

          {/* Mostrar servicios adicionales seleccionados */}
          {serviciosAdicionales && serviciosAdicionales.length > 0 && (
            <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
              <p className="text-sm font-medium text-emerald-800 mb-2">
                Servicios adicionales seleccionados:
              </p>
              <div className="space-y-1">
                {serviciosAdicionales.map(servicio => (
                  <div key={servicio.id} className="flex justify-between text-xs text-emerald-700">
                    <span>• {servicio.nombre}</span>
                    <span className="font-semibold">
                      ${parseFloat(servicio.precio_adicional).toLocaleString('es-AR')}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-emerald-200 flex justify-between text-sm font-semibold text-emerald-900">
                <span>Total adicional:</span>
                <span>${totalServiciosAdicionales.toLocaleString('es-AR')}</span>
              </div>
            </div>
          )}

          {salon?.capacidad && (
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Capacidad máxima:</span>
              <span className="font-medium">
                {salon.capacidad} personas
              </span>
            </div>
          )}
        </div>

        {/* Horarios de atención */}
        <div className="mb-6">
          <h4 className="font-medium text-gray-800 mb-2">Horarios disponibles</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>• Lunes a Domingo: 8:00 - 23:00</p>
            <p>• Reservas mínimas de 1 hora</p>
            <p>• Confirmación inmediata del propietario</p>
          </div>
        </div>

        {/* Estado de disponibilidad */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-green-600 mb-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium">Disponible para reservar</span>
          </div>
          <p className="text-xs text-gray-500">
            Verificaremos la disponibilidad en tiempo real durante el proceso de reserva
          </p>
        </div>

        {/* Botón de reserva */}
        <div className="space-y-3">
          <button
            onClick={handleReservarClick}
            className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Reservar Ahora</span>
          </button>

          {!user && (
            <p className="text-xs text-center text-gray-500">
              Necesitas iniciar sesión para hacer una reserva
            </p>
          )}
        </div>

        {/* Información adicional */}
        <div className="mt-6 pt-4 border-t">
          <div className="space-y-2 text-xs text-gray-500">
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Confirmación inmediata</span>
            </div>
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Reserva segura</span>
            </div>
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2m-2-6v6a2 2 0 01-2 2H9a2 2 0 01-2-2V10a2 2 0 012-2h2m2-2V4a2 2 0 012-2h4a2 2 0 012 2v4a2 2 0 01-2 2h-4a2 2 0 01-2-2z" />
              </svg>
              <span>Soporte 24/7</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Reserva */}
      <ReservaModal
        salon={salon}
        isOpen={showReservaModal}
        onClose={() => setShowReservaModal(false)}
        serviciosAdicionales={serviciosAdicionales}
      />
    </>
  );
}