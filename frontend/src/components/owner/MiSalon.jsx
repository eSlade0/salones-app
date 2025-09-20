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
  X
} from 'lucide-react';

const MiSalon = ({ user }) => {
  const [view, setView] = useState('list'); // 'empty', 'create', 'list', 'detail'
  
  // Salón estático de ejemplo
  const salonEstatico = {
    id: 1,
    nombre: "Salón Eventos Paradise",
    descripcion: "Elegante salón de eventos con capacidad para 200 personas. Perfecto para bodas, cumpleaños, eventos corporativos y celebraciones especiales. Cuenta con sistema de sonido profesional, iluminación LED, aire acondicionado, cocina equipada y amplio estacionamiento.",
    capacidad: "200",
    direccion: "Av. Libertador 1234, Catamarca Capital",
    telefono: "+54 383 456-7890",
    email: "info@salonparadise.com",
    precio: "3500",
    fechaCreacion: "15/11/2024",
    fotos: []
  };

  const [salones, setSalones] = useState([salonEstatico]);
  const [salonActual, setSalonActual] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    capacidad: '',
    direccion: '',
    telefono: '',
    email: '',
    precio: '',
    fotos: []
  });

  // Función para crear nuevo salón
  const crearSalon = () => {
    const nuevoSalon = {
      id: Date.now(),
      ...formData,
      fechaCreacion: new Date().toLocaleDateString()
    };
    setSalones([...salones, nuevoSalon]);
    setFormData({
      nombre: '', descripcion: '', capacidad: '', direccion: '', 
      telefono: '', email: '', precio: '', fotos: []
    });
    setView('list');
  };

  // Función para eliminar salón
  const eliminarSalon = (id) => {
    setSalones(salones.filter(salon => salon.id !== id));
    if (salones.length === 1) {
      setView('list'); // Ya no volver a vista vacía
    }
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
          onClick={() => setView('create')}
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
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setView(salones.length > 0 ? 'list' : 'list')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nuevo Salón</h1>
          <p className="text-gray-600">Completa la información de tu salón de eventos</p>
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
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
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
                value={formData.capacidad}
                onChange={(e) => setFormData({...formData, capacidad: e.target.value})}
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
                value={formData.precio}
                onChange={(e) => setFormData({...formData, precio: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Ej: 2500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción
              </label>
              <textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                rows="4"
                placeholder="Describe tu salón de eventos..."
              ></textarea>
            </div>
          </div>

          {/* Contacto y fotos */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Contacto y Ubicación</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dirección
              </label>
              <input
                type="text"
                value={formData.direccion}
                onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Calle y número"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="+54 9 11 1234-5678"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="contacto@salon.com"
              />
            </div>

            {/* Upload de fotos */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Foto Principal
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-emerald-500 transition-colors cursor-pointer">
                <div className="text-center">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Arrastra una imagen o haz clic para seleccionar</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG hasta 5MB</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={() => setView(salones.length > 0 ? 'list' : 'list')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={crearSalon}
            disabled={!formData.nombre || !formData.capacidad || !formData.precio}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-300"
          >
            Crear Salón
          </button>
        </div>
      </div>
    </div>
  );

  // Vista de lista de salones
  const renderListaSalones = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Salones</h1>
          <p className="text-gray-600">Gestiona todos tus salones de eventos</p>
        </div>
        <button
          onClick={() => setView('create')}
          className="inline-flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Salón</span>
        </button>
      </div>

      {/* Grid de salones */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {salones.map((salon) => (
          <div key={salon.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            {/* Imagen */}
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
                  <span>{salon.direccion || 'Dirección no especificada'}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-emerald-600">
                  ${salon.precio}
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
    </div>
  );

  // Vista de detalles del salón
  const renderDetalleSalon = () => (
    <div className="space-y-6">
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
          <button className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 px-4 py-2 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
            <Edit className="w-4 h-4" />
            <span>Editar</span>
          </button>
          <button 
            onClick={() => eliminarSalon(salonActual.id)}
            className="inline-flex items-center space-x-2 text-red-600 hover:text-red-700 px-4 py-2 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Eliminar</span>
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Imagen principal y galería */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-64 bg-gradient-to-r from-emerald-400 to-blue-500 flex items-center justify-center">
              <Camera className="w-16 h-16 text-white opacity-70" />
            </div>
          </div>

          {/* Galería adicional */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Galería</h3>
            <div className="grid grid-cols-3 gap-3">
              {[1,2,3,4,5,6].map((i) => (
                <div key={i} className="aspect-square bg-gradient-to-br from-emerald-300 to-blue-400 rounded-lg flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white opacity-70" />
                </div>
              ))}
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
                  <p className="font-medium">{salonActual?.direccion || 'No especificada'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Teléfono</p>
                  <p className="font-medium">{salonActual?.telefono || 'No especificado'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{salonActual?.email || 'No especificado'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Precio */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Precio</h3>
            <div className="text-3xl font-bold text-emerald-600">
              ${salonActual?.precio}
            </div>
            <p className="text-sm text-gray-500">por evento</p>
          </div>

          {/* Estadísticas rápidas */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Reservas totales</span>
                <span className="font-semibold">24</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Este mes</span>
                <span className="font-semibold">5</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Calificación</span>
                <span className="font-semibold">4.8 ⭐</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render principal según la vista actual
  return (
    <div>
      {view === 'empty' && renderVistaVacia()}
      {view === 'create' && renderFormulario()}
      {view === 'list' && renderListaSalones()}
      {view === 'detail' && renderDetalleSalon()}
    </div>
  );
};

export default MiSalon;