import React, { useState } from 'react';
import { 
  Building2, 
  Camera, 
  MapPin, 
  Phone, 
  Mail, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Users, 
  Star,
  ArrowLeft,
  Upload,
  X,
  Loader,
  AlertCircle,
  Save,
  Check,
  Image,
  Tag
} from 'lucide-react';
import { useSalonesPropietario } from '../../../hooks/useSalonesPropietario';

const MiSalon = ({ user }) => {
  const [view, setView] = useState('list'); // 'empty', 'create', 'list', 'detail', 'edit'
  const [salonActual, setSalonActual] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    capacidad: '',
    direccion: '',
    provincia: 'Catamarca',
    departamento: '',
    localidad: '',
    precio_base: '',
    etiquetas: []
  });

  const {
    salones,
    etiquetas,
    loading,
    loadingEtiquetas,
    error,
    crearSalon,
    actualizarSalon,
    eliminarSalon,
    obtenerSalonPorId,
    actualizarEtiquetasSalon,
    subirFotoSalon,
    subirMultiplesFotosSalon,
    eliminarFotoSalon,
    marcarFotoPrincipal,
    cargarSalones
  } = useSalonesPropietario();

  // Manejar cambios en el formulario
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

  // Limpiar formulario
  const limpiarFormulario = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      capacidad: '',
      direccion: '',
      provincia: 'Catamarca',
      departamento: '',
      localidad: '',
      precio_base: '',
      etiquetas: []
    });
  };

  // Cargar datos del salón en el formulario para editar
  const cargarSalonEnFormulario = (salon) => {
    setFormData({
      nombre: salon.nombre || '',
      descripcion: salon.descripcion || '',
      capacidad: salon.capacidad?.toString() || '',
      direccion: salon.direccion || '',
      provincia: salon.provincia || 'Catamarca',
      departamento: salon.departamento || '',
      localidad: salon.localidad || '',
      precio_base: salon.precio_base?.toString() || '',
      etiquetas: salon.etiquetas?.map(e => e.etiqueta_id) || []
    });
  };

  // Crear nuevo salón
  const handleCrearSalon = async () => {
    const { etiquetas, ...salonData } = formData;
    const resultado = await crearSalon(salonData);
    if (resultado.success) {
      // Si hay etiquetas seleccionadas, actualizarlas
      if (etiquetas.length > 0) {
        await actualizarEtiquetasSalon(resultado.salon.id, etiquetas);
      }
      limpiarFormulario();
      setView('list');
    }
  };

  // Actualizar salón
  const handleActualizarSalon = async () => {
    const { etiquetas, ...salonData } = formData;
    const resultado = await actualizarSalon(salonActual.id, salonData);
    if (resultado.success) {
      // Actualizar etiquetas
      await actualizarEtiquetasSalon(salonActual.id, etiquetas);
      // Recargar datos del salón
      const salonActualizado = await obtenerSalonPorId(salonActual.id);
      setSalonActual(salonActualizado);
      setIsEditing(false);
      setView('detail');
    }
  };

  // Eliminar salón
  const handleEliminarSalon = async () => {
    const resultado = await eliminarSalon(salonActual.id);
    if (resultado.success) {
      setShowDeleteConfirm(false);
      setView('list');
    }
  };

  // Manejar subida de fotos
  const handleFileUpload = async (files, salonId) => {
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    try {
      if (files.length === 1) {
        await subirFotoSalon(salonId, files[0]);
      } else {
        await subirMultiplesFotosSalon(salonId, files);
      }
      
      // Recargar datos del salón
      const salonActualizado = await obtenerSalonPorId(salonId);
      setSalonActual(salonActualizado);
    } catch (error) {
      console.error('Error al subir fotos:', error);
    } finally {
      setUploadingPhotos(false);
    }
  };

  // Componente de loading
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando tus salones...</p>
        </div>
      </div>
    );
  }

  // Componente de error
  const ErrorAlert = ({ message, onRetry }) => (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
      <div className="flex items-center">
        <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
        <div className="flex-1">
          <p className="text-red-800">{message}</p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-red-600 hover:text-red-700 font-medium"
          >
            Reintentar
          </button>
        )}
      </div>
    </div>
  );

  // Componente selector de etiquetas
  const EtiquetasSelector = () => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Etiquetas del salón
      </label>
      {loadingEtiquetas ? (
        <div className="flex items-center justify-center py-4">
          <Loader className="w-5 h-5 animate-spin text-gray-400" />
          <span className="ml-2 text-gray-500">Cargando etiquetas...</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {etiquetas.map((etiqueta) => (
            <label key={etiqueta.etiqueta_id} className="flex items-center space-x-2 p-2 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={formData.etiquetas.includes(etiqueta.etiqueta_id)}
                onChange={() => handleEtiquetaToggle(etiqueta.etiqueta_id)}
                className="text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">{etiqueta.nombre}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );

  // Componente de subida de fotos
  const PhotoUploader = ({ salonId }) => (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">
        Fotos del salón
      </label>
      
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-emerald-500 transition-colors">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileUpload(e.target.files, salonId)}
          className="hidden"
          id={`file-upload-${salonId}`}
          disabled={uploadingPhotos}
        />
        <label
          htmlFor={`file-upload-${salonId}`}
          className="cursor-pointer flex flex-col items-center"
        >
          {uploadingPhotos ? (
            <Loader className="w-8 h-8 animate-spin text-gray-400 mb-2" />
          ) : (
            <Upload className="w-8 h-8 text-gray-400 mb-2" />
          )}
          <p className="text-sm text-gray-600 text-center">
            {uploadingPhotos ? 'Subiendo fotos...' : 'Arrastra imágenes o haz clic para seleccionar'}
          </p>
          <p className="text-xs text-gray-500 mt-1">PNG, JPG, WebP hasta 10MB cada una</p>
        </label>
      </div>
    </div>
  );

  // Componente galería de fotos
  const PhotoGallery = ({ salon }) => {
    if (!salon.fotos || salon.fotos.length === 0) {
      return (
        <div className="bg-gray-50 rounded-lg p-8 text-center">
          <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No hay fotos subidas</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {salon.fotos.map((foto) => (
          <div key={foto.id} className="relative group">
            <img
              src={foto.url}
              alt="Foto del salón"
              className="w-full h-32 object-cover rounded-lg border"
            />
            
            {/* Indicador de foto principal */}
            {foto.es_principal && (
              <div className="absolute top-2 left-2 bg-emerald-600 text-white text-xs px-2 py-1 rounded">
                Principal
              </div>
            )}
            
            {/* Botones de acción */}
            <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center space-x-2">
              {!foto.es_principal && (
                <button
                  onClick={() => marcarFotoPrincipal(salon.id, foto.id)}
                  className="bg-white text-gray-800 p-1 rounded hover:bg-gray-100"
                  title="Marcar como principal"
                >
                  <Star className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => eliminarFotoSalon(salon.id, foto.id)}
                className="bg-red-600 text-white p-1 rounded hover:bg-red-700"
                title="Eliminar foto"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Vista vacía - Sin salones
  const renderVistaVacia = () => (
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
          onClick={() => {
            limpiarFormulario();
            setView('create');
          }}
          className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Agregar Nuevo Salón</span>
        </button>
      </div>
    </div>
  );

  // Formulario de creación/edición
  const renderFormulario = () => (
    <div className="space-y-6">
      {error && <ErrorAlert message={error} />}
      
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => {
            if (isEditing) {
              setIsEditing(false);
              setView('detail');
            } else {
              setView('list');
            }
            limpiarFormulario();
          }}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Editar Salón' : 'Nuevo Salón'}
          </h1>
          <p className="text-gray-600">
            {isEditing ? 'Actualiza la información de tu salón' : 'Completa la información de tu salón de eventos'}
          </p>
        </div>
      </div>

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
              ></textarea>
            </div>
          </div>

          {/* Ubicación */}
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

            {/* Upload de fotos placeholder */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Foto Principal
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-emerald-500 transition-colors cursor-pointer">
                <div className="text-center">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Arrastra una imagen o haz clic para seleccionar</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG hasta 5MB (Próximamente)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={() => {
              if (isEditing) {
                setIsEditing(false);
                setView('detail');
              } else {
                setView('list');
              }
              limpiarFormulario();
            }}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={isEditing ? handleActualizarSalon : handleCrearSalon}
            disabled={!formData.nombre || !formData.capacidad || !formData.precio_base || !formData.departamento || !formData.localidad}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-300 flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{isEditing ? 'Actualizar Salón' : 'Crear Salón'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Vista de lista de salones
  const renderListaSalones = () => (
    <div className="space-y-6">
      {error && <ErrorAlert message={error} onRetry={cargarSalones} />}
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Salones</h1>
          <p className="text-gray-600">Gestiona todos tus salones de eventos</p>
        </div>
        <button
          onClick={() => {
            limpiarFormulario();
            setView('create');
          }}
          className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Salón</span>
        </button>
      </div>

      {/* Grid de salones */}
      {salones.length === 0 ? (
        renderVistaVacia()
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {salones.map((salon) => (
            <div key={salon.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              {/* Imagen placeholder */}
              <div className="h-48 bg-gradient-to-r from-emerald-400 to-blue-500 flex items-center justify-center">
                <Camera className="w-12 h-12 text-white opacity-70" />
              </div>

              {/* Contenido */}
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">{salon.nombre}</h3>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-gray-600">4.8</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>Hasta {salon.capacidad} personas</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{salon.direccion || `${salon.localidad}, ${salon.departamento}`}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-emerald-600">
                    ${salon.precio_base}
                  </span>
                  <button
                    onClick={() => {
                      setSalonActual(salon);
                      setView('detail');
                    }}
                    className="inline-flex items-center space-x-1 text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Ver detalles</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Modal de confirmación para eliminar
  const ModalEliminar = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirmar eliminación</h3>
        <p className="text-gray-600 mb-6">
          ¿Estás seguro de que deseas eliminar el salón "{salonActual?.nombre}"? 
          Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end space-x-4">
          <button
            onClick={() => setShowDeleteConfirm(false)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleEliminarSalon}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );

  // Vista de detalles del salón
  const renderDetalleSalon = () => (
    <div className="space-y-6">
      {error && <ErrorAlert message={error} />}
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setView('list')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{salonActual?.nombre}</h1>
            <p className="text-gray-600">Detalles y configuración del salón</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => {
              cargarSalonEnFormulario(salonActual);
              setIsEditing(true);
              setView('create');
            }}
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 px-4 py-2 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Editar</span>
          </button>
          <button 
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center space-x-2 text-red-600 hover:text-red-700 px-4 py-2 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Eliminar</span>
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Imagen principal y descripción */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-64 bg-gradient-to-r from-emerald-400 to-blue-500 flex items-center justify-center">
              <Camera className="w-16 h-16 text-white opacity-70" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Descripción</h3>
            <p className="text-gray-600 leading-relaxed">
              {salonActual?.descripcion || 'No hay descripción disponible.'}
            </p>
          </div>
        </div>

        {/* Panel lateral con información */}
        <div className="space-y-6">
          {/* Información básica */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Capacidad</p>
                  <p className="font-medium">{salonActual?.capacidad} personas</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Ubicación</p>
                  <p className="font-medium">
                    {salonActual?.direccion || `${salonActual?.localidad}, ${salonActual?.departamento}`}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500">Provincia</p>
                <p className="font-medium">{salonActual?.provincia}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Departamento</p>
                <p className="font-medium">{salonActual?.departamento}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Localidad</p>
                <p className="font-medium">{salonActual?.localidad}</p>
              </div>
            </div>
          </div>

          {/* Precio */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Precio</h3>
            <div className="text-3xl font-bold text-emerald-600">
              ${salonActual?.precio_base}
            </div>
            <p className="text-sm text-gray-500">por evento</p>
          </div>

          {/* Estadísticas placeholder */}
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
        </div>
      </div>

      {/* Modal de confirmación */}
      {showDeleteConfirm && <ModalEliminar />}
    </div>
  );

  // Render principal según la vista actual
  return (
    <div>
      {view === 'list' && renderListaSalones()}
      {view === 'create' && renderFormulario()}
      {view === 'detail' && renderDetalleSalon()}
    </div>
  );
};

export default MiSalon;