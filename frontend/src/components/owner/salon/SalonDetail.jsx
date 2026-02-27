import React, { useState } from 'react';
import {
  ArrowLeft, Edit, Trash2, Users, MapPin, Camera, Tag, AlertCircle,
  Check, Plus, Car, FileText, ShieldAlert, Clock, Info, Percent
} from 'lucide-react';
import PhotoGallery from './PhotoGallery';
import DeleteConfirmModal from './DeleteConfirmModal';
import DescuentoModal from './DescuentoModal';
import EstadoSalonBadge from '../EstadoSalonBadge';

const SalonDetail = ({
  salon,
  onEdit,
  onDelete,
  onBack,
  onPhotoUpload,
  onDeletePhoto,
  onSetMainPhoto,
  onUpdateDescuento
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDescuentoModal, setShowDescuentoModal] = useState(false);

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
            onClick={() => setShowDescuentoModal(true)}
            className={`inline-flex items-center space-x-2 px-4 py-2 border rounded-lg transition-colors ${salon.descuento_activo
                ? 'text-orange-600 border-orange-500 bg-orange-50 hover:bg-orange-100'
                : 'text-orange-600 border-orange-400 hover:bg-orange-50'
              }`}
          >
            <Percent className="w-4 h-4" />
            <span>{salon.descuento_activo ? `Descuento -${salon.descuento_porcentaje}%` : 'Descuento'}</span>
          </button>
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

      {/* Otras alertas de estado... */}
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

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Columna Izquierda: Galería y Detalles Principales */}
        <div className="lg:col-span-2 space-y-6">

          {/* Galería de fotos */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-900">Galería de Fotos</h3>
              <span className="text-sm text-gray-500">{salon.fotos?.length || 0} fotos</span>
            </div>
            <div className="p-6">
              <PhotoGallery
                salon={salon}
                onDeletePhoto={onDeletePhoto}
                onSetMainPhoto={onSetMainPhoto}
              />
            </div>
          </div>

          {/* Servicios */}
          <ServiciosCard servicios={salon.servicios} />

          {/* Descripción */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              Descripción
            </h3>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">
              {salon.descripcion || 'No hay descripción disponible.'}
            </p>
          </div>

          {/* Políticas y Normas */}
          <PoliticasCard
            politica={salon.politica_cancelacion}
            normas={salon.normas_salon}
          />

        </div>

        {/* Columna Derecha: Info Lateral */}
        <div className="space-y-6">
          {/* Precio */}
          <PrecioCard precio={salon.precio_base} modo={salon.modo_reserva} salon={salon} />

          {/* Información básica */}
          <InfoCard salon={salon} />

          {/* Etiquetas */}
          <EtiquetasCard etiquetas={salon.etiquetas} />

          {/* Estadísticas (Placeholder) */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Reservas totales</span>
                <span className="font-semibold">{salon.total_reservas || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Calificación</span>
                <div className="flex items-center gap-1">
                  <span className="font-semibold">{salon.calificacion_promedio || '-'}</span>
                  <span className="text-yellow-400">⭐</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      <DeleteConfirmModal
        salon={salon}
        isOpen={showDeleteModal}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {/* Modal de descuento */}
      <DescuentoModal
        isOpen={showDescuentoModal}
        onClose={() => setShowDescuentoModal(false)}
        salon={salon}
        onSave={onUpdateDescuento}
      />
    </div>
  );
};

// Componente de Servicios
const ServiciosCard = ({ servicios }) => {
  if (!servicios || (!servicios.incluidos?.length && !servicios.adicionales?.length)) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Servicios del Salón</h3>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Incluidos */}
        {servicios.incluidos?.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <div className="p-1 bg-emerald-100 rounded-full">
                <Check className="w-4 h-4 text-emerald-600" />
              </div>
              Incluidos en el Alquiler
            </h4>
            <ul className="space-y-2">
              {servicios.incluidos.map((s) => (
                <li key={s.id} className="flex items-start gap-2 text-gray-600 text-sm">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-1.5 flex-shrink-0" />
                  <span>{s.nombre}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Adicionales */}
        {servicios.adicionales?.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <div className="p-1 bg-blue-100 rounded-full">
                <Plus className="w-4 h-4 text-blue-600" />
              </div>
              Servicios Adicionales
            </h4>
            <ul className="space-y-2">
              {servicios.adicionales.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-gray-600 text-sm bg-gray-50 p-2 rounded">
                  <span>{s.nombre}</span>
                  <span className="font-semibold text-blue-600">
                    +${s.precio_adicional}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

// Componente de Políticas
const PoliticasCard = ({ politica, normas }) => {
  if (!politica && !normas) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Políticas y Normas</h3>

      <div className="space-y-6">
        {politica && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-orange-500" />
              Política de Cancelación
            </h4>
            <div className="bg-orange-50 text-orange-800 text-sm p-3 rounded-lg border border-orange-100">
              {politica}
            </div>
          </div>
        )}

        {normas && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-500" />
              Normas del Salón
            </h4>
            <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded-lg border border-blue-100 whitespace-pre-line">
              {normas}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Componente de información básica
const InfoCard = ({ salon }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Lugar</h3>
    <div className="space-y-4">

      <InfoItem
        icon={<Users className="w-5 h-5" />}
        label="Capacidad Máxima"
        value={`${salon.capacidad} personas`}
      />

      <InfoItem
        icon={<MapPin className="w-5 h-5" />}
        label="Ubicación"
        value={salon.direccion || `${salon.localidad}, ${salon.departamento}`}
        subValue={salon.provincia}
      />

      <InfoItem
        icon={<Car className="w-5 h-5" />}
        label="Estacionamiento"
        value={salon.tiene_estacionamiento ? "Disponible en el lugar" : "No disponible"}
        highlight={salon.tiene_estacionamiento}
      />

      <div className="pt-4 mt-4 border-t border-gray-100">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Dirección detallada</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p><span className="font-medium">Provincia:</span> {salon.provincia}</p>
          <p><span className="font-medium">Depto:</span> {salon.departamento}</p>
          <p><span className="font-medium">Localidad:</span> {salon.localidad}</p>
        </div>
      </div>

    </div>
  </div>
);

const InfoItem = ({ icon, label, value, subValue, highlight }) => (
  <div className="flex items-start space-x-3">
    <div className={`mt-0.5 ${highlight ? 'text-emerald-500' : 'text-gray-400'}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="font-medium text-gray-900">{value}</p>
      {subValue && <p className="text-sm text-gray-500">{subValue}</p>}
    </div>
  </div>
);

// Componente de etiquetas
const EtiquetasCard = ({ etiquetas }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
      <Tag className="w-5 h-5 text-gray-400" />
      Características / Etiquetas
    </h3>
    {etiquetas && etiquetas.length > 0 ? (
      <div className="flex flex-wrap gap-2">
        {etiquetas.map((etiqueta) => (
          <span
            key={etiqueta.etiqueta_id}
            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-default"
          >
            {etiqueta.nombre}
          </span>
        ))}
      </div>
    ) : (
      <p className="text-gray-500 text-sm italic">No hay etiquetas asignadas</p>
    )}
  </div>
);

// Componente de precio
const PrecioCard = ({ precio, modo, salon }) => {
  const tieneDescuento = salon?.descuento_activo && salon?.descuento_porcentaje > 0;
  const precioConDescuento = tieneDescuento
    ? precio - (precio * salon.descuento_porcentaje / 100)
    : precio;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="mb-4">
        <span className="text-sm text-gray-500 uppercase tracking-widest font-semibold">Precio Base</span>
        {tieneDescuento ? (
          <>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg text-gray-400 line-through">${precio}</span>
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{salon.descuento_porcentaje}%</span>
            </div>
            <div className="flex items-baseline mt-1">
              <span className="text-4xl font-bold text-orange-600">
                ${precioConDescuento.toLocaleString('es-AR', { maximumFractionDigits: 0 })}
              </span>
              <span className="ml-2 text-gray-500">/ evento</span>
            </div>
            {salon.descuento_motivo && (
              <p className="text-xs text-orange-500 mt-1 font-medium">{salon.descuento_motivo}</p>
            )}
          </>
        ) : (
          <div className="flex items-baseline mt-1">
            <span className="text-4xl font-bold text-emerald-600">${precio}</span>
            <span className="ml-2 text-gray-500">/ evento</span>
          </div>
        )}
      </div>

      <div className={`p-3 rounded-lg border flex items-center gap-3 ${modo === 'automatico'
        ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
        : 'bg-blue-50 border-blue-100 text-blue-800'
        }`}>
        <Clock className="w-5 h-5 flex-shrink-0" />
        <div>
          <p className="text-sm font-bold">Reserva {modo === 'automatico' ? 'Instantánea' : 'Manual'}</p>
          <p className="text-xs opacity-90">
            {modo === 'automatico'
              ? 'Confirmación inmediata'
              : 'Requiere tu aprobación'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SalonDetail;