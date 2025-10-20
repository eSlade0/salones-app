import { FaCheckCircle, FaUtensils, FaCamera, FaPaintBrush, FaMusic, FaWifi, FaParking, FaSnowflake, FaLightbulb, FaVolumeUp } from "react-icons/fa";
import { useState } from 'react';

const ICON_MAP = {
  'FaUtensils': FaUtensils,
  'FaCamera': FaCamera,
  'FaPaintBrush': FaPaintBrush,
  'FaMusic': FaMusic,
  'FaWifi': FaWifi,
  'FaParking': FaParking,
  'FaSnowflake': FaSnowflake,
  'FaLightbulb': FaLightbulb,
  'FaVolumeUp': FaVolumeUp,
  'FaCheckCircle': FaCheckCircle
};

export default function Servicios({ salon, onServiciosChange }) {
  const serviciosIncluidos = salon?.servicios?.incluidos || [];
  const serviciosAdicionales = salon?.servicios?.adicionales || [];
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState([]);

  const getIcon = (iconName) => {
    const IconComponent = ICON_MAP[iconName] || FaCheckCircle;
    return IconComponent;
  };

  const formatPrice = (precio) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(precio);
  };

  const handleToggleServicio = (servicio) => {
    const yaSeleccionado = serviciosSeleccionados.find(s => s.id === servicio.id);
    
    let nuevosSeleccionados;
    if (yaSeleccionado) {
      nuevosSeleccionados = serviciosSeleccionados.filter(s => s.id !== servicio.id);
    } else {
      nuevosSeleccionados = [...serviciosSeleccionados, servicio];
    }
    
    setServiciosSeleccionados(nuevosSeleccionados);
    
    // Notificar al componente padre
    if (onServiciosChange) {
      onServiciosChange(nuevosSeleccionados);
    }
  };

  const isSeleccionado = (servicioId) => {
    return serviciosSeleccionados.some(s => s.id === servicioId);
  };

  return (
    <section className="mb-6">
      <h2 className="text-2xl font-semibold mb-4">Servicios</h2>

      {/* Incluidos */}
      {serviciosIncluidos.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-3 text-gray-700">✓ Incluidos en el alquiler</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {serviciosIncluidos.map((servicio) => {
              const IconComponent = getIcon(servicio.icono);
              return (
                <div key={servicio.id} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                  <IconComponent className="text-emerald-600 mt-1 flex-shrink-0" size={20} />
                  <div>
                    <p className="font-medium text-gray-900">{servicio.nombre}</p>
                    {servicio.descripcion && (
                      <p className="text-sm text-gray-600">{servicio.descripcion}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Estacionamiento */}
      {salon?.tiene_estacionamiento && (
        <div className="mb-6">
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <FaParking className="text-blue-600 mt-1 flex-shrink-0" size={20} />
            <div>
              <p className="font-medium text-gray-900">Estacionamiento disponible</p>
              <p className="text-sm text-gray-600">Estacionamiento gratuito para los invitados</p>
            </div>
          </div>
        </div>
      )}

      {/* Adicionales */}
      {serviciosAdicionales.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold mb-3 text-gray-700">💎 Servicios adicionales</h3>
          <p className="text-sm text-gray-600 mb-3">Selecciona los servicios adicionales que desees contratar</p>
          <div className="grid md:grid-cols-2 gap-3">
            {serviciosAdicionales.map((servicio) => {
              const IconComponent = getIcon(servicio.icono);
              const seleccionado = isSeleccionado(servicio.id);
              
              return (
                <button
                  key={servicio.id}
                  type="button"
                  onClick={() => handleToggleServicio(servicio)}
                  className={`flex items-start justify-between gap-3 p-3 rounded-lg border-2 transition-all text-left ${
                    seleccionado
                      ? 'bg-emerald-50 border-emerald-500 shadow-md'
                      : 'bg-gray-50 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1">
                    <div className="relative">
                      <IconComponent 
                        className={`mt-1 flex-shrink-0 ${seleccionado ? 'text-emerald-600' : 'text-gray-600'}`} 
                        size={20} 
                      />
                      {seleccionado && (
                        <FaCheckCircle 
                          className="absolute -top-1 -right-1 text-emerald-600 bg-white rounded-full" 
                          size={12} 
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${seleccionado ? 'text-emerald-900' : 'text-gray-900'}`}>
                        {servicio.nombre}
                      </p>
                      {servicio.descripcion && (
                        <p className="text-sm text-gray-600">{servicio.descripcion}</p>
                      )}
                    </div>
                  </div>
                  {servicio.precio_adicional > 0 && (
                    <span className={`text-sm font-semibold whitespace-nowrap ${
                      seleccionado ? 'text-emerald-700' : 'text-emerald-600'
                    }`}>
                      + {formatPrice(servicio.precio_adicional)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          
          {/* Resumen de servicios seleccionados */}
          {serviciosSeleccionados.length > 0 && (
            <div className="mt-4 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
              <p className="font-semibold text-emerald-900 mb-2">
                Servicios adicionales seleccionados: {serviciosSeleccionados.length}
              </p>
              <div className="space-y-1">
                {serviciosSeleccionados.map(servicio => (
                  <div key={servicio.id} className="flex justify-between text-sm">
                    <span className="text-gray-700">{servicio.nombre}</span>
                    <span className="font-semibold text-emerald-700">
                      {formatPrice(servicio.precio_adicional)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-emerald-200 flex justify-between font-semibold">
                <span className="text-emerald-900">Total adicional:</span>
                <span className="text-emerald-700">
                  {formatPrice(
                    serviciosSeleccionados.reduce((sum, s) => sum + parseFloat(s.precio_adicional || 0), 0)
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mensaje si no hay servicios */}
      {serviciosIncluidos.length === 0 && serviciosAdicionales.length === 0 && !salon?.tiene_estacionamiento && (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-500">No hay servicios registrados para este salón</p>
        </div>
      )}
    </section>
  );
}