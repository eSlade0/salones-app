import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import EtiquetasSelector from './EtiquetasSelector';
import MapSelector from './MapSelector';

const SalonForm = ({ 
  salon = null, 
  etiquetas = [], 
  isEditing = false, 
  onSubmit, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    capacidad: '',
    direccion: '',
    provincia: 'Catamarca',
    departamento: '',
    localidad: '',
    precio_base: '',
    etiquetas: [],
    lat: null,
    lng: null
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cargar datos del salón al editar
  useEffect(() => {
    if (isEditing && salon) {
      setFormData({
        nombre: salon.nombre || '',
        descripcion: salon.descripcion || '',
        capacidad: salon.capacidad?.toString() || '',
        direccion: salon.direccion || '',
        provincia: salon.provincia || 'Catamarca',
        departamento: salon.departamento || '',
        localidad: salon.localidad || '',
        precio_base: salon.precio_base?.toString() || '',
        etiquetas: salon.etiquetas?.map(e => e.etiqueta_id) || [],
        lat: salon.lat || null,
        lng: salon.lng || null
      });
    }
  }, [isEditing, salon]);

  // Manejar cambios en inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Manejar selección de etiquetas
  const handleEtiquetaToggle = (etiquetaId) => {
    setFormData(prev => ({
      ...prev,
      etiquetas: prev.etiquetas.includes(etiquetaId)
        ? prev.etiquetas.filter(id => id !== etiquetaId)
        : [...prev.etiquetas, etiquetaId]
    }));
  };

  // Manejar cambios de ubicación en el mapa
  const handleLocationChange = (lat, lng) => {
    setFormData(prev => ({
      ...prev,
      lat,
      lng
    }));
  };

  // Manejar envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const result = await onSubmit(formData);
    
    if (result.success) {
      // El componente padre maneja la navegación
    }
    
    setIsSubmitting(false);
  };

  // Validar formulario
  const isFormValid = formData.nombre && 
                      formData.capacidad && 
                      formData.precio_base && 
                      formData.departamento && 
                      formData.localidad;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onCancel}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Editar Salón' : 'Nuevo Salón'}
          </h1>
          <p className="text-gray-600">
            {isEditing 
              ? 'Actualiza la información de tu salón' 
              : 'Completa la información de tu salón de eventos'
            }
          </p>
        </div>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Información básica */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Información Básica</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Salón *
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Ej: Salón Paradise"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacidad Máxima *
                </label>
                <input
                  type="number"
                  name="capacidad"
                  value={formData.capacidad}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Ej: 150"
                  min="1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio por Evento *
                </label>
                <input
                  type="number"
                  name="precio_base"
                  value={formData.precio_base}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Ej: 2500"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  rows="4"
                  placeholder="Describe tu salón de eventos..."
                />
              </div>
            </div>

            {/* Ubicación y etiquetas */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Ubicación</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Provincia *
                </label>
                <select
                  name="provincia"
                  value={formData.provincia}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                >
                  <option value="Catamarca">Catamarca</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Departamento *
                </label>
                <input
                  type="text"
                  name="departamento"
                  value={formData.departamento}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Ej: Capital"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Localidad *
                </label>
                <input
                  type="text"
                  name="localidad"
                  value={formData.localidad}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Ej: San Fernando del Valle de Catamarca"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección
                </label>
                <input
                  type="text"
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Calle y número"
                />
              </div>

              {/* Mapa para seleccionar ubicación */}
              <MapSelector
                lat={formData.lat}
                lng={formData.lng}
                onLocationChange={handleLocationChange}
                disabled={false}
              />

              {/* Selector de etiquetas */}
              <EtiquetasSelector
                etiquetas={etiquetas}
                selectedEtiquetas={formData.etiquetas}
                onEtiquetaToggle={handleEtiquetaToggle}
              />
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-300 flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>
                {isSubmitting 
                  ? 'Guardando...' 
                  : isEditing 
                    ? 'Actualizar Salón' 
                    : 'Crear Salón'
                }
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SalonForm;