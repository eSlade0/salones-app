import React, { useState } from 'react';
import { ArrowLeft, Edit, Trash2, Users, MapPin, Camera, Tag } from 'lucide-react';
import PhotoUploader from './PhotoUploader';
import PhotoGallery from './PhotoGallery';
import DeleteConfirmModal from './DeleteConfirmModal';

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
            <h1 className="text-3xl font-bold text-gray-900">{salon.nombre}</h1>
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