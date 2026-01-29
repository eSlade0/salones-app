import React, { useState } from 'react';
import { ArrowLeft, Edit, Trash2, Users, MapPin, Camera, Tag, AlertCircle } from 'lucide-react';
import PhotoUploader from './PhotoUploader';
import PhotoGallery from './PhotoGallery';
import DeleteConfirmModal from './DeleteConfirmModal';
import EstadoSalonBadge from '../EstadoSalonBadge';

const SalonDetail = ({ 
  salon, 
  onEdit, 
  onDelete, 
  onBack, 
  onPhotoUpload,
  onDeletePhoto,
  onSetMainPhoto 
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!salon) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600">Salón no encontrado</p>
      </div>
    );
  }

  const handleDelete = async (salonId) => {
    const result = await onDelete(salonId);
    if (result.success) {
      setShowDeleteModal(false);
      // El componente padre maneja la navegación
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <h1 className="text-3xl font-bold text-gray-900">{salon.nombre}</h1>
              {salon.estado_aprobacion && (
                <EstadoSalonBadge estado={salon.estado_aprobacion} size="md" />
              )}
            </div>
            <p className="text-gray-600">Detalles y configuración del salón</p>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <button 
            onClick={() => onEdit(salon)}
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 px-4 py-2 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Editar</span>
          </button>
          <button 
            onClick={() => setShowDeleteModal(true)}
            className="inline-flex items-center space-x-2 text-red-600 hover:text-red-700 px-4 py-2 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Eliminar</span>
          </button>
        </div>
      </div>

      {/* Alertas de estado de aprobación */}
      {salon.estado_aprobacion === 'pendiente' && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Pendiente de Aprobación
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Tu salón está en proceso de revisión. Un administrador lo revisará pronto y recibirás una notificación cuando sea aprobado.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {salon.estado_aprobacion === 'en_revision' && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                En Revisión
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  Un administrador está revisando tu salón actualmente. Pronto recibirás una respuesta.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {salon.estado_aprobacion === 'rechazado' && salon.motivo_rechazo && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Salón Rechazado
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p className="font-medium">Motivo:</p>
                <p className="mt-1">{salon.motivo_rechazo}</p>
                <p className="mt-2 text-xs text-red-600">
                  Puedes editar tu salón y volverá a estado "Pendiente" para una nueva revisión.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {salon.estado_aprobacion === 'requiere_cambios' && salon.cambios_requeridos && (
        <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-orange-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-orange-800">
                Cambios Requeridos
              </h3>
              <div className="mt-2 text-sm text-orange-700">
                <p className="font-medium">El administrador solicita los siguientes cambios:</p>
                <p className="mt-1">{salon.cambios_requeridos}</p>
                <p className="mt-2 text-xs text-orange-600">
                  Por favor realiza los cambios solicitados. Al editar tu salón, se volverá a enviar para aprobación.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Galería de fotos */}
        <div className="lg:col-span-2 space-y-6">
          {/* Foto principal */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-64 bg-gradient-to-r from-emerald-400 to-blue-500 flex items-center justify-center relative">
              {salon.fotos && salon.fotos.length > 0 ? (
                <img
                  src={salon.fotos.find(f => f.es_principal)?.url || salon.fotos[0]?.url}
                  alt={salon.nombre}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="w-16 h-16 text-white opacity-70" />
              )}
            </div>
          </div>

          {/* Subir fotos */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Gestionar Fotos</h3>
            <PhotoUploader 
              salonId={salon.id} 
              onPhotoUpload={onPhotoUpload} 
            />
          </div>

          {/* Galería de todas las fotos */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Galería ({salon.fotos?.length || 0} fotos)
            </h3>
            <PhotoGallery 
              salon={salon} 
              onDeletePhoto={onDeletePhoto}
              onSetMainPhoto={onSetMainPhoto}
            />
          </div>

          {/* Descripción */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Descripción</h3>
            <p className="text-gray-600 leading-relaxed">
              {salon.descripcion || 'No hay descripción disponible.'}
            </p>
          </div>
        </div>

        {/* Panel lateral con información */}
        <div className="space-y-6">
          {/* Información básica */}
          <InfoCard salon={salon} />

          {/* Etiquetas */}
          <EtiquetasCard etiquetas={salon.etiquetas} />

          {/* Precio */}
          <PrecioCard precio={salon.precio_base} />

          {/* Estadísticas */}
          <EstadisticasCard />
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      <DeleteConfirmModal
        salon={salon}
        isOpen={showDeleteModal}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};

// Componente de información básica
const InfoCard = ({ salon }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Información</h3>
    <div className="space-y-4">
      <div className="flex items-center space-x-3">
        <Users className="w-5 h-5 text-gray-400 flex-shrink-0" />
        <div>
          <p className="text-sm text-gray-500">Capacidad</p>
          <p className="font-medium">{salon.capacidad} personas</p>
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0" />
        <div>
          <p className="text-sm text-gray-500">Ubicación</p>
          <p className="font-medium">
            {salon.direccion || `${salon.localidad}, ${salon.departamento}`}
          </p>
        </div>
      </div>

      <div>
        <p className="text-sm text-gray-500">Provincia</p>
        <p className="font-medium">{salon.provincia}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500">Departamento</p>
        <p className="font-medium">{salon.departamento}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500">Localidad</p>
        <p className="font-medium">{salon.localidad}</p>
      </div>
    </div>
  </div>
);

// Componente de etiquetas
const EtiquetasCard = ({ etiquetas }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Etiquetas</h3>
    {etiquetas && etiquetas.length > 0 ? (
      <div className="flex flex-wrap gap-2">
        {etiquetas.map((etiqueta) => (
          <span
            key={etiqueta.etiqueta_id}
            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800"
          >
            <Tag className="w-3 h-3 mr-1" />
            {etiqueta.nombre}
          </span>
        ))}
      </div>
    ) : (
      <p className="text-gray-500">No hay etiquetas asignadas</p>
    )}
  </div>
);

// Componente de precio
const PrecioCard = ({ precio }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-2">Precio</h3>
    <div className="text-3xl font-bold text-emerald-600">
      ${precio}
    </div>
    <p className="text-sm text-gray-500">por evento</p>
  </div>
);

// Componente de estadísticas (placeholder)
const EstadisticasCard = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas</h3>
    <div className="space-y-3">
      <div className="flex justify-between">
        <span className="text-gray-600">Reservas totales</span>
        <span className="font-semibold">-</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-600">Este mes</span>
        <span className="font-semibold">-</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-600">Calificación</span>
        <span className="font-semibold">- ⭐</span>
      </div>
    </div>
  </div>
);

export default SalonDetail;