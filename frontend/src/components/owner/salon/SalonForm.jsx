import React, { useState, useEffect } from "react";
import { ArrowLeft, Save, Info, Clock, Image, Settings } from "lucide-react";
import EtiquetasSelector from "./EtiquetasSelector";
import MapSelector from "./MapSelector";
import TurnosManager from "./TurnosManager";
import PhotoGallery from "./PhotoGallery";
import ServiciosSelector from "./ServiciosSelector";

const SalonForm = ({
  salon = null,
  etiquetas = [],
  serviciosDisponibles = [],
  isEditing = false,
  onSubmit,
  onCancel,
}) => {
  const [activeTab, setActiveTab] = useState("informacion");
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    capacidad: "",
    direccion: "",
    provincia: "Catamarca",
    departamento: "",
    localidad: "",
    precio_base: "",
    etiquetas: [],
    lat: null,
    lng: null,
    tiene_estacionamiento: false,
    politica_cancelacion: "",
    normas_salon: "",
    servicios: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedSalonId, setSavedSalonId] = useState(salon?.id || null);

  useEffect(() => {
    if (isEditing && salon) {
      setFormData({
        nombre: salon.nombre || "",
        descripcion: salon.descripcion || "",
        capacidad: salon.capacidad?.toString() || "",
        direccion: salon.direccion || "",
        provincia: salon.provincia || "Catamarca",
        departamento: salon.departamento || "",
        localidad: salon.localidad || "",
        precio_base: salon.precio_base?.toString() || "",
        etiquetas: salon.etiquetas?.map((e) => e.etiqueta_id) || [],
        lat: salon.lat || null,
        lng: salon.lng || null,
        tiene_estacionamiento: salon.tiene_estacionamiento || false,
        politica_cancelacion: salon.politica_cancelacion || "",
        normas_salon: salon.normas_salon || "",
        servicios: [],
      });
      setSavedSalonId(salon.id);
    }
  }, [isEditing, salon]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEtiquetaToggle = (etiquetaId) => {
    setFormData((prev) => ({
      ...prev,
      etiquetas: prev.etiquetas.includes(etiquetaId)
        ? prev.etiquetas.filter((id) => id !== etiquetaId)
        : [...prev.etiquetas, etiquetaId],
    }));
  };

  const handleServiciosChange = (servicios) => {
    setFormData((prev) => ({
      ...prev,
      servicios,
    }));
  };

  const handleLocationChange = (lat, lng) => {
    setFormData((prev) => ({
      ...prev,
      lat,
      lng,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await onSubmit(formData);

    if (result.success) {
      // Guardar el ID del salón creado para poder gestionar turnos
      if (result.salon?.id) {
        setSavedSalonId(result.salon.id);
      }
      // Si es creación, cambiar a la pestaña de turnos
      if (!isEditing) {
        setActiveTab("turnos");
      }
    }

    setIsSubmitting(false);
  };

  const isFormValid =
    formData.nombre &&
    formData.capacidad &&
    formData.precio_base &&
    formData.departamento &&
    formData.localidad;

  const tabs = [
    { id: "informacion", label: "Información", icon: Info },
    {
      id: "servicios",
      label: "Servicios",
      icon: Settings,
      disabled: !savedSalonId,
    },
    { id: "turnos", label: "Turnos", icon: Clock, disabled: !savedSalonId },
    { id: "fotos", label: "Fotos", icon: Image, disabled: !savedSalonId },
  ];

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
            {isEditing ? "Editar Salón" : "Nuevo Salón"}
          </h1>
          <p className="text-gray-600">
            {isEditing
              ? "Actualiza la información de tu salón"
              : "Completa la información de tu salón de eventos"}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isDisabled = tab.disabled;

            return (
              <button
                key={tab.id}
                onClick={() => !isDisabled && setActiveTab(tab.id)}
                disabled={isDisabled}
                className={`
                  flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm
                  transition-colors
                  ${
                    isActive
                      ? "border-emerald-500 text-emerald-600"
                      : isDisabled
                      ? "border-transparent text-gray-400 cursor-not-allowed"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
                {isDisabled && (
                  <span className="text-xs bg-gray-200 px-2 py-0.5 rounded-full">
                    Guarda primero
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {activeTab === "informacion" && (
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Información básica */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Información Básica
                </h3>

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
                    Precio Base (Referencia) *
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
                  <p className="text-xs text-gray-500 mt-1">
                    Este es un precio de referencia. Los precios específicos se
                    configuran en los turnos.
                  </p>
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
                {/* Estacionamiento */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="tiene_estacionamiento"
                    name="tiene_estacionamiento"
                    checked={formData.tiene_estacionamiento}
                    onChange={handleInputChange}
                    className="mt-1 w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                  />
                  <div className="flex-1">
                    <label
                      htmlFor="tiene_estacionamiento"
                      className="block text-sm font-medium text-gray-900 cursor-pointer"
                    >
                      ¿Tiene estacionamiento disponible?
                    </label>
                    <p className="text-xs text-gray-600 mt-1">
                      Marca si el salón cuenta con estacionamiento para los
                      invitados
                    </p>
                  </div>
                </div>
              </div>

              {/* Ubicación y etiquetas */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Ubicación
                </h3>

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

                <MapSelector
                  lat={formData.lat}
                  lng={formData.lng}
                  onLocationChange={handleLocationChange}
                  disabled={false}
                />

                <EtiquetasSelector
                  etiquetas={etiquetas}
                  selectedEtiquetas={formData.etiquetas}
                  onEtiquetaToggle={handleEtiquetaToggle}
                />
              </div>
              {/* Políticas y normas */}
              <div className="col-span-full mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Políticas y Normas
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Política de Cancelación
                    </label>
                    <textarea
                      name="politica_cancelacion"
                      value={formData.politica_cancelacion}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      rows="4"
                      placeholder="Ej: Cancelación gratuita hasta 30 días antes del evento. Entre 15-30 días: devolución del 50%. Menos de 15 días: sin devolución."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Define las condiciones de cancelación y reembolso
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Normas del Salón
                    </label>
                    <textarea
                      name="normas_salon"
                      value={formData.normas_salon}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      rows="4"
                      placeholder="Ej: No se permite fumar en el interior. La música debe finalizar a las 3 AM. El salón debe quedar limpio al finalizar."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Reglas y normas que los clientes deben seguir
                    </p>
                  </div>
                </div>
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
                    ? "Guardando..."
                    : isEditing
                    ? "Actualizar Salón"
                    : "Crear Salón"}
                </span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'servicios' && savedSalonId && (
  <div className="p-6">
    <ServiciosSelector
      serviciosDisponibles={serviciosDisponibles}
      serviciosSeleccionados={formData.servicios}
      onChange={handleServiciosChange}
    />
    
    <div className="flex justify-end mt-6 pt-6 border-t border-gray-200">
      <button
        type="button"
        onClick={async () => {
          // Guardar servicios
          if (formData.servicios.length > 0) {
            try {
              const token = localStorage.getItem('token');
              const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/servicios/salon/${savedSalonId}`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ servicios: formData.servicios })
              });
              
              if (response.ok) {
                console.log('Servicios guardados exitosamente');
              } else {
                console.error('Error al guardar servicios');
              }
            } catch (error) {
              console.error('Error al guardar servicios:', error);
            }
          }
          setActiveTab('turnos');
        }}
        className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center space-x-2"
      >
        <Save className="w-4 h-4" />
        <span>Guardar y Continuar</span>
      </button>
    </div>
  </div>
)}

        {activeTab === "turnos" && savedSalonId && (
          <div className="p-6">
            <TurnosManager salonId={savedSalonId} />
          </div>
        )}

        {activeTab === "fotos" && savedSalonId && (
          <div className="p-6">
            <PhotoGallery salonId={savedSalonId} />
          </div>
        )}
      </div>
    </div>
  );
};

export default SalonForm;
