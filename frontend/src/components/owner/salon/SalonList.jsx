import React from 'react';
import { Building2, Plus, Eye, Users, MapPin, Star, Tag, Camera } from 'lucide-react';
import EstadoSalonBadge from '../EstadoSalonBadge';

const SalonList = ({ salones, onViewDetail, onCreateNew, isEmpty }) => {
  // Vista vacía - Sin salones
  if (isEmpty) {
    return (
      <div className="text-center py-20">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            No tienes salones registrados
          </h2>
          <p className="text-gray-600 mb-8">
            Crea tu primer salón de eventos para comenzar a recibir reservas y gestionar tu negocio.
          </p>
          <button
            onClick={onCreateNew}
            className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Agregar Nuevo Salón</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Salones</h1>
          <p className="text-gray-600">Gestiona todos tus salones de eventos</p>
        </div>
        <button
          onClick={onCreateNew}
          className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Salón</span>
        </button>
      </div>

      {/* Grid de salones */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {salones.map((salon) => (
          <SalonCard
            key={salon.id}
            salon={salon}
            onViewDetail={() => onViewDetail(salon)}
          />
        ))}
      </div>
    </div>
  );
};

// Componente individual de tarjeta de salón
const SalonCard = ({ salon, onViewDetail }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {/* Imagen */}
      <div className="h-48 bg-gray-200 relative overflow-hidden group-hover:opacity-90 transition-opacity">
        {salon.fotos && salon.fotos.length > 0 ? (
          <>
            <img
              src={salon.fotos.find(f => f.es_principal)?.url || salon.fotos[0]?.url}
              alt={salon.nombre}
              className="w-full h-full object-cover"
            />
            {/* Badge de estado (superpuesto en la imagen si hay imagen) */}
            {salon.estado_aprobacion && salon.estado_aprobacion !== 'aprobado' && (
              <div className="absolute top-2 right-2 z-10">
                <EstadoSalonBadge estado={salon.estado_aprobacion} />
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <Camera className="w-12 h-12 text-gray-300" />
          </div>
        )}
      </div>

      {/* Contenido */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900">{salon.nombre}</h3>
          <div className="flex items-center space-x-1">
            {salon.calificacion_promedio > 0 ? (
              <>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i <= Math.round(salon.calificacion_promedio)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                        }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {Number(salon.calificacion_promedio).toFixed(1)}
                </span>
                <span className="text-xs text-gray-400">({salon.total_resenas})</span>
              </>
            ) : (
              <span className="text-xs text-gray-400 italic">Sin reseñas</span>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Users className="w-4 h-4 flex-shrink-0" />
            <span>Hasta {salon.capacidad} personas</span>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">
              {salon.direccion || `${salon.localidad}, ${salon.departamento}`}
            </span>
          </div>

          {salon.etiquetas && salon.etiquetas.length > 0 && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Tag className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">
                {salon.etiquetas.slice(0, 2).map(e => e.nombre).join(', ')}
                {salon.etiquetas.length > 2 && (
                  <span className="text-gray-400"> +{salon.etiquetas.length - 2} más</span>
                )}
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-emerald-600">
            ${salon.precio_base}
          </span>
          <button
            onClick={onViewDetail}
            className="inline-flex items-center space-x-1 text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Ver detalles</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SalonList;