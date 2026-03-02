import React, { useState, useEffect } from "react";
import { ArrowLeft, Save, Info, Clock, Image, Settings } from "lucide-react";
import EtiquetasSelector from "./EtiquetasSelector";
import MapSelector from "./MapSelector";
import TurnosManager from "./TurnosManager";
import PhotoGallery from "./PhotoGallery";
import PhotoUploaderWizard from "./PhotoUploaderWizard";
import ServiciosSelector from "./ServiciosSelector";
import { useGeoref } from '../../../hooks/useGeoref';

const SalonForm = ({
  salon = null,
  etiquetas = [],
  serviciosDisponibles = [],
  isEditing = false,
  onSubmit,
  onCancel,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState("informacion");
  const [wizardStep, setWizardStep] = useState(1); // 1: Info, 2: Servicios, 3: Turnos, 4: Fotos

  // Hook de Georef para departamentos y localidades
  const {
    departamentos,
    localidades,
    loadingDepartamentos,
    loadingLocalidades,
    getLocalidades
  } = useGeoref();

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    capacidad: "",
    direccion: "",
    provincia: "Catamarca",
    departamento: "",
    localidad: "",
    precio_base: "",
    modo_reserva: "automatico",
    etiquetas: [],
    lat: null,
    lng: null,
    tiene_estacionamiento: false,
    politica_cancelacion: "",
    normas_salon: "",
    servicios: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [savedSalonId, setSavedSalonId] = useState(salon?.id || null);
  const [formErrors, setFormErrors] = useState({});

  const validateField = (name, value) => {
    let error = "";
    if (name === "nombre") {
      if (!value) error = "El nombre es obligatorio";
      else if (value.length < 5) error = "Debe tener al menos 5 caracteres";
      else if (value.length > 100) error = "No puede superar los 100 caracteres";
    }
    if (name === "descripcion") {
      if (!value) error = "La descripción es obligatoria";
      else if (value.length < 20) error = "Debe tener al menos 20 caracteres";
      else if (value.length > 1000) error = "No puede superar los 1000 caracteres";
    }
    if (name === "politica_cancelacion") {
      if (!value) error = "Las políticas de cancelación son obligatorias";
      else if (value.length < 10) error = "Debe tener al menos 10 caracteres";
      else if (value.length > 1000) error = "No puede superar los 1000 caracteres";
    }
    if (name === "normas_salon") {
      if (!value) error = "Las normas del salón son obligatorias";
      else if (value.length < 10) error = "Debe tener al menos 10 caracteres";
      else if (value.length > 1000) error = "No puede superar los 1000 caracteres";
    }
    
    setFormErrors(prev => ({ ...prev, [name]: error }));
  };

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
        modo_reserva: salon.modo_reserva || "automatico",
        etiquetas: salon.etiquetas?.map((e) => e.etiqueta_id) || [],
        lat: salon.lat || null,
        lng: salon.lng || null,
        tiene_estacionamiento: salon.tiene_estacionamiento || false,
        politica_cancelacion: salon.politica_cancelacion || "",
        normas_salon: salon.normas_salon || "",
        servicios: salon.servicios ? [
          ...(salon.servicios.incluidos || []).map(s => ({ ...s, servicio_id: s.id, es_incluido: true })),
          ...(salon.servicios.adicionales || []).map(s => ({ ...s, servicio_id: s.id, es_incluido: false }))
        ] : [],
      });
      setSavedSalonId(salon.id);

      // Cargar localidades si hay departamento seleccionado
      if (salon.departamento) {
        getLocalidades(salon.departamento);
      }
    }
  }, [isEditing, salon]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Si cambia el departamento, resetear localidad y cargar nuevas
    if (name === 'departamento') {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        localidad: '' // Resetear localidad
      }));
      getLocalidades(value);
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
    
    validateField(name, value);
  };

  // ... (rest of functions: handleEtiquetaToggle, handleServiciosChange, handleLocationChange, etc.)
  /* Keeping explicit reference to not break file structure, this edit block covers imports and initial logic up to Line 100 approx */
  /* But I need to replace INPUTS too. Those are further down. */
  /* Can I use multiple chunks? No, I am using replace_file_content. */
  /* I will split this into two calls or use a larger chunk if possible. */
  /* The inputs are around line 417-444. */
  /* The replace_file_content tool supports StartLine/EndLine. */
  /* I can't replace non-contiguous blocks with replace_file_content. */
  /* I'll use multi_replace_file_content instead. */
  /* Cancelling this replace_file_content call and switching to multi_replace_file_content. */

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

  const reverseGeocode = async (lat, lng) => {
    if (!lat || !lng) return;
    setIsGeocoding(true);
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'es'
          }
        }
      );
      const data = await response.json();
      
      if (data && data.address) {
        const { road, house_number } = data.address;
        if (road) {
          const fullAddress = house_number ? `${road} ${house_number}` : road;
          setFormData(prev => ({
            ...prev,
            direccion: fullAddress
          }));
        }
      }
    } catch (error) {
      console.error('Error in reverse geocoding:', error);
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleLocationChange = (lat, lng) => {
    setFormData((prev) => ({
      ...prev,
      lat,
      lng,
    }));
    
    // Auto-completar dirección si se selecciona en el mapa
    if (lat && lng) {
      reverseGeocode(lat, lng);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await onSubmit(formData);

    if (result.success) {
      // Guardar el ID del salón creado
      if (result.salon?.id) {
        setSavedSalonId(result.salon.id);
      }

      // Si está en modo wizard (creación), avanzar al siguiente paso
      if (!isEditing) {
        setWizardStep(2); // Ir a servicios
      }
    }

    setIsSubmitting(false);
  };

  const isFormValid =
    formData.nombre?.length >= 5 &&
    formData.capacidad &&
    formData.precio_base &&
    formData.departamento &&
    formData.localidad &&
    formData.descripcion?.length >= 20 &&
    formData.politica_cancelacion?.length >= 10 &&
    formData.normas_salon?.length >= 10;

  const tabs = [
    { id: "informacion", label: "Información", icon: Info },
    {
      id: "servicios",
      label: "Servicios",
      icon: Settings,
      disabled: false, // Ahora habilitado durante creación
    },
    { id: "turnos", label: "Turnos", icon: Clock, disabled: false }, // Ahora habilitado durante creación
    { id: "fotos", label: "Fotos", icon: Image, disabled: false }, // Ahora habilitado durante creación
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

      {/* Indicador de Progreso del Wizard (solo en creación) */}
      {!isEditing && (
        <div className="mb-6">
          <div className="flex items-center justify-between">
            {[
              { step: 1, label: "Información" },
              { step: 2, label: "Servicios" },
              { step: 3, label: "Turnos" },
              { step: 4, label: "Fotos" },
            ].map((item, index) => (
              <React.Fragment key={item.step}>
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${wizardStep > item.step
                      ? "bg-emerald-500 text-white"
                      : wizardStep === item.step
                        ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                        : "bg-gray-200 text-gray-500"
                      }`}
                  >
                    {wizardStep > item.step ? "✓" : item.step}
                  </div>
                  <span
                    className={`text-xs mt-2 font-medium ${wizardStep >= item.step
                      ? "text-emerald-600"
                      : "text-gray-400"
                      }`}
                  >
                    {item.label}
                  </span>
                </div>
                {index < 3 && (
                  <div
                    className={`flex-1 h-1 mx-2 mb-6 transition-colors ${wizardStep > item.step ? "bg-emerald-500" : "bg-gray-200"
                      }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Tabs (solo en edición) */}
      {isEditing && (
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
                  ${isActive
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
      )}

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {/* PASO 1: INFORMACIÓN (creación) o Tab Información (edición) */}
        {((!isEditing && wizardStep === 1) || (isEditing && activeTab === "informacion")) && (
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
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors duration-200 ${formErrors.nombre ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'}`}
                    placeholder="Ej: Salón Paradise"
                    minLength={5}
                    maxLength={100}
                    required
                  />
                  {formErrors.nombre && <p className="text-red-500 text-xs mt-1">{formErrors.nombre}</p>}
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

                {/* Modo de Reserva */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Modo de Reserva *
                  </label>
                  <div className="space-y-3">
                    <label className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all hover:bg-emerald-50 ${formData.modo_reserva === 'automatico' ? 'border-emerald-600 bg-emerald-50' : 'border-gray-300'}`}>
                      <input
                        type="radio"
                        name="modo_reserva"
                        value="automatico"
                        checked={formData.modo_reserva === 'automatico'}
                        onChange={handleInputChange}
                        className="mt-1"
                      />
                      <div className="ml-3 flex-1">
                        <span className="font-semibold text-gray-900">Automático</span>
                        <p className="text-xs text-gray-600 mt-1">
                          Las reservas se confirman instantáneamente. Ideal para maximizar ocupación.
                        </p>
                      </div>
                    </label>

                    <label className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all hover:bg-emerald-50 ${formData.modo_reserva === 'manual' ? 'border-emerald-600 bg-emerald-50' : 'border-gray-300'}`}>
                      <input
                        type="radio"
                        name="modo_reserva"
                        value="manual"
                        checked={formData.modo_reserva === 'manual'}
                        onChange={handleInputChange}
                        className="mt-1"
                      />
                      <div className="ml-3 flex-1">
                        <span className="font-semibold text-gray-900">Manual</span>
                        <p className="text-xs text-gray-600 mt-1">
                          Debes aprobar cada reserva antes de que el cliente realice el pago. Mayor control.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors duration-200 ${formErrors.descripcion ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'}`}
                    rows="4"
                    placeholder="Describe tu salón de eventos..."
                    minLength={20}
                    maxLength={1000}
                    required
                  />
                  {formErrors.descripcion && <p className="text-red-500 text-xs mt-1">{formErrors.descripcion}</p>}
                </div>

                <EtiquetasSelector
                  etiquetas={etiquetas}
                  selectedEtiquetas={formData.etiquetas}
                  onEtiquetaToggle={handleEtiquetaToggle}
                />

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

              {/* Ubicación */}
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

                <div className="space-y-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Departamento *
                  </label>
                  <select
                    name="departamento"
                    value={formData.departamento}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:bg-gray-100 disabled:text-gray-500"
                    required
                    disabled={loadingDepartamentos}
                  >
                    <option value="">Selecciona un departamento</option>
                    {departamentos.map((depto) => (
                      <option key={depto.id} value={depto.nombre}>
                        {depto.nombre}
                      </option>
                    ))}
                  </select>
                  {loadingDepartamentos && <p className="text-xs text-gray-500 mt-1">Cargando departamentos...</p>}
                </div>

                <div className="space-y-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Localidad *
                  </label>
                  <select
                    name="localidad"
                    value={formData.localidad}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:bg-gray-100 disabled:text-gray-500"
                    required
                    disabled={!formData.departamento || loadingLocalidades}
                  >
                    <option value="">Selecciona una localidad</option>
                    {localidades.map((loc) => (
                      <option key={loc.id} value={loc.nombre}>
                        {loc.nombre}
                      </option>
                    ))}
                  </select>
                  {loadingLocalidades && <p className="text-xs text-gray-500 mt-1">Cargando localidades...</p>}
                  {!formData.departamento && <p className="text-xs text-gray-500 mt-1">Selecciona un departamento primero</p>}
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dirección
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="direccion"
                      value={formData.direccion}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${isGeocoding ? 'bg-gray-50' : ''}`}
                      placeholder="Calle y número"
                    />
                    {isGeocoding && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-600"></div>
                      </div>
                    )}
                  </div>
                </div>

                <MapSelector
                  lat={formData.lat}
                  lng={formData.lng}
                  onLocationChange={handleLocationChange}
                  disabled={false}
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
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors duration-200 ${formErrors.politica_cancelacion ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'}`}
                      rows="4"
                      placeholder="Ej: Cancelación gratuita hasta 30 días antes del evento. Entre 15-30 días: devolución del 50%. Menos de 15 días: sin devolución."
                      minLength={10}
                      maxLength={1000}
                      required
                    />
                    {formErrors.politica_cancelacion ? (
                      <p className="text-red-500 text-xs mt-1">{formErrors.politica_cancelacion}</p>
                    ) : (
                      <p className="text-xs text-gray-500 mt-1">Define las condiciones de cancelación y reembolso</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Normas del Salón
                    </label>
                    <textarea
                      name="normas_salon"
                      value={formData.normas_salon}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors duration-200 ${formErrors.normas_salon ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'}`}
                      rows="4"
                      placeholder="Ej: No se permite fumar en el interior. La música debe finalizar a las 3 AM. El salón debe quedar limpio al finalizar."
                      minLength={10}
                      maxLength={1000}
                      required
                    />
                    {formErrors.normas_salon ? (
                      <p className="text-red-500 text-xs mt-1">{formErrors.normas_salon}</p>
                    ) : (
                      <p className="text-xs text-gray-500 mt-1">Reglas y normas que los clientes deben seguir</p>
                    )}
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

        {/* PASO 2: SERVICIOS (creación) o Tab Servicios (edición) */}
        {((!isEditing && wizardStep === 2) || (isEditing && activeTab === 'servicios')) && (
          <div className="p-6">
            <ServiciosSelector
              serviciosDisponibles={serviciosDisponibles}
              serviciosSeleccionados={formData.servicios}
              onChange={handleServiciosChange}
            />

            <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-gray-200">
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  ← Volver
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  // Guardar servicios si hay alguno seleccionado
                  if (savedSalonId && formData.servicios && formData.servicios.length > 0) {
                    try {
                      const token = localStorage.getItem('token');
                      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
                      const url = apiUrl.endsWith('/api')
                        ? `${apiUrl}/servicios/salon/${savedSalonId}`
                        : `${apiUrl}/api/servicios/salon/${savedSalonId}`;

                      await fetch(url, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ servicios: formData.servicios })
                      });
                    } catch (error) {
                      console.error('Error al guardar servicios:', error);
                    }
                  }
                  setWizardStep(3);
                }}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center space-x-2"
              >
                <span>{!isEditing ? 'Continuar a Turnos →' : 'Continuar'}</span>
              </button>
            </div>
          </div>
        )}


        {/* PASO 3: TURNOS (creación) o Tab Turnos (edición) */}
        {((!isEditing && wizardStep === 3) || (isEditing && activeTab === "turnos")) && (
          <div className="p-6">
            {savedSalonId ? (
              <>
                <TurnosManager salonId={savedSalonId} />

                {!isEditing && (
                  <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setWizardStep(2)}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      ← Volver a Servicios
                    </button>
                    <button
                      type="button"
                      onClick={() => setWizardStep(4)}
                      className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      Continuar a Fotos →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Error: No se pudo crear el salón</h3>
                <p className="text-gray-600 mb-6">
                  Debes completar y guardar la información básica primero.
                </p>
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Volver al inicio
                </button>
              </div>
            )}
          </div>
        )}


        {/* PASO 4: FOTOS (creación) o Tab Fotos (edición) */}
        {((!isEditing && wizardStep === 4) || (isEditing && activeTab === "fotos")) && (
          <div className="p-6">
            {savedSalonId ? (
              <>
                <PhotoUploaderWizard salonId={savedSalonId} />

                {!isEditing && (
                  <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setWizardStep(3)}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      ← Volver a Turnos
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSuccess) onSuccess();
                        else onCancel();
                      }}
                      className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center space-x-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Finalizar Creación</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Image className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Error: No se pudo crear el salón</h3>
                <p className="text-gray-600 mb-6">
                  Debes completar y guardar la información básica primero.
                </p>
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Volver al inicio
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SalonForm;