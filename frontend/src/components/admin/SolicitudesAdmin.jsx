import React, { useState } from 'react';
import { 
  FileCheck,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Send,
  Clock,
  Users,
  DollarSign,
  MapPin,
  Phone,
  Mail,
  UserCheck,
  Image as ImageIcon,
  FileText,
  X,
  Download,
  Building2,
  AlertCircle
} from 'lucide-react';

const SolicitudesAdmin = ({ user }) => {
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showChangesModal, setShowChangesModal] = useState(false);
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [cambiosRequeridos, setCambiosRequeridos] = useState('');
  const [filterStatus, setFilterStatus] = useState('pendiente');

  // Datos simulados de solicitudes
  const solicitudes = [
    {
      id: 1,
      propietario: "Nuevo Propietario SA",
      email: "nuevo@email.com",
      telefono: "+54 383 456-3333",
      nombreSalon: "Salón Fiesta Grande",
      ubicacion: "Av. Principal 5678, Catamarca",
      capacidad: 250,
      precioBase: 4000,
      descripcion: "Salón amplio con todas las comodidades modernas. Cuenta con aire acondicionado, sistema de sonido profesional, iluminación LED programable y espacio para 250 personas cómodamente.",
      servicios: ["Aire acondicionado", "Sonido profesional", "Iluminación LED", "Estacionamiento", "Cocina equipada"],
      imagenes: 12,
      documentacion: ["DNI", "Habilitación comercial", "Planos", "Seguro de responsabilidad civil"],
      estado: "pendiente",
      fechaSolicitud: "2024-12-14T10:30:00",
      diasEspera: 2
    },
    {
      id: 2,
      propietario: "Eventos del Valle",
      email: "valle@email.com",
      telefono: "+54 383 456-4444",
      nombreSalon: "Valle Imperial",
      ubicacion: "Zona Sur, Catamarca",
      capacidad: 180,
      precioBase: 3000,
      descripcion: "Hermoso salón con vista panorámica.",
      servicios: ["Aire acondicionado", "Sonido básico"],
      estado: "requiere_cambios",
      motivoRechazo: "Faltan fotos del interior del salón y certificado de habilitación actualizado. Por favor, adjuntar al menos 8 fotos de alta calidad del interior y el documento de habilitación vigente.",
      fechaSolicitud: "2024-12-10T15:20:00",
      fechaUltimaModificacion: "2024-12-12T09:15:00",
      imagenes: 5,
      documentacion: ["DNI"],
      diasEspera: 5
    },
    {
      id: 3,
      propietario: "María Fernández",
      email: "maria.f@email.com",
      telefono: "+54 383 456-5555",
      nombreSalon: "Espacio Jardín",
      ubicacion: "Barrio Norte, Catamarca",
      capacidad: 120,
      precioBase: 2500,
      descripcion: "Salón al aire libre con jardín amplio, perfecto para eventos diurnos.",
      servicios: ["Jardín exterior", "Parrilla", "Sonido básico", "Iluminación exterior"],
      imagenes: 10,
      documentacion: ["DNI", "Habilitación comercial"],
      estado: "pendiente",
      fechaSolicitud: "2024-12-15T08:45:00",
      diasEspera: 1
    },
    {
      id: 4,
      propietario: "Grupo Eventos Premium",
      email: "premium@email.com",
      telefono: "+54 383 456-6666",
      nombreSalon: "Premium Hall",
      ubicacion: "Centro, Catamarca",
      capacidad: 300,
      precioBase: 5500,
      descripcion: "Salón de lujo con todas las comodidades premium.",
      servicios: ["Sistema de sonido 5.1", "Iluminación inteligente", "Aire acondicionado central", "Cocina gourmet", "Estacionamiento cubierto"],
      imagenes: 15,
      documentacion: ["DNI", "Habilitación comercial", "Planos", "Seguro"],
      estado: "en_revision",
      fechaSolicitud: "2024-12-13T14:00:00",
      diasEspera: 3
    }
  ];

  const solicitudesFiltradas = solicitudes.filter(s => 
    filterStatus === 'todas' || s.estado === filterStatus
  );

  const stats = {
    total: solicitudes.length,
    pendientes: solicitudes.filter(s => s.estado === 'pendiente').length,
    enRevision: solicitudes.filter(s => s.estado === 'en_revision').length,
    requierenCambios: solicitudes.filter(s => s.estado === 'requiere_cambios').length
  };

  const handleAprobar = (solicitud) => {
    if (window.confirm(`¿Estás seguro de aprobar el salón "${solicitud.nombreSalon}"?`)) {
      console.log('Aprobando solicitud:', solicitud.id);
      alert('Solicitud aprobada exitosamente');
    }
  };

  const handleRechazar = () => {
    if (!motivoRechazo.trim()) {
      alert('Debes especificar un motivo de rechazo');
      return;
    }
    console.log('Rechazando solicitud:', selectedSolicitud.id, motivoRechazo);
    alert('Solicitud rechazada');
    setShowRejectModal(false);
    setMotivoRechazo('');
  };

  const handleSolicitarCambios = () => {
    if (!cambiosRequeridos.trim()) {
      alert('Debes especificar qué cambios son necesarios');
      return;
    }
    console.log('Solicitando cambios:', selectedSolicitud.id, cambiosRequeridos);
    alert('Notificación enviada al propietario');
    setShowChangesModal(false);
    setCambiosRequeridos('');
  };

  // Modal de detalles
  const ModalDetalles = () => {
    if (!selectedSolicitud) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedSolicitud.nombreSalon}</h2>
                <p className="text-gray-600">Detalles completos de la solicitud</p>
              </div>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setSelectedSolicitud(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Estado */}
            <div className={`p-4 rounded-xl border-2 ${
              selectedSolicitud.estado === 'pendiente' ? 'bg-orange-50 border-orange-200' :
              selectedSolicitud.estado === 'requiere_cambios' ? 'bg-yellow-50 border-yellow-200' :
              selectedSolicitud.estado === 'en_revision' ? 'bg-blue-50 border-blue-200' :
              'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    selectedSolicitud.estado === 'pendiente' ? 'bg-orange-100 text-orange-800' :
                    selectedSolicitud.estado === 'requiere_cambios' ? 'bg-yellow-100 text-yellow-800' :
                    selectedSolicitud.estado === 'en_revision' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedSolicitud.estado === 'pendiente' ? 'Pendiente de revisión' :
                     selectedSolicitud.estado === 'requiere_cambios' ? 'Requiere cambios' :
                     selectedSolicitud.estado === 'en_revision' ? 'En revisión' : selectedSolicitud.estado}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Hace {selectedSolicitud.diasEspera} días
                </div>
              </div>
            </div>

            {/* Información del propietario */}
            <div className="bg-blue-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <UserCheck className="w-5 h-5 mr-2 text-blue-600" />
                Información del Propietario
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Nombre:</span>
                  <span className="text-sm font-medium text-gray-900">{selectedSolicitud.propietario}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{selectedSolicitud.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{selectedSolicitud.telefono}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    Solicitud: {new Date(selectedSolicitud.fechaSolicitud).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Información del salón */}
            <div className="bg-emerald-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Building2 className="w-5 h-5 mr-2 text-emerald-600" />
                Información del Salón
              </h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Ubicación</p>
                    <p className="text-sm text-gray-900">{selectedSolicitud.ubicacion}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-600">Capacidad</p>
                      <p className="text-sm font-semibold text-gray-900">{selectedSolicitud.capacidad} personas</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-600">Precio Base</p>
                      <p className="text-sm font-semibold text-gray-900">${selectedSolicitud.precioBase}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Descripción */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Descripción</h3>
              <p className="text-gray-700 text-sm leading-relaxed">{selectedSolicitud.descripcion}</p>
            </div>

            {/* Servicios */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Servicios Incluidos</h3>
              <div className="flex flex-wrap gap-2">
                {selectedSolicitud.servicios.map((servicio, index) => (
                  <span key={index} className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm rounded-full">
                    {servicio}
                  </span>
                ))}
              </div>
            </div>

            {/* Documentación */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Documentación Adjunta</h3>
              <div className="grid grid-cols-2 gap-3">
                {selectedSolicitud.documentacion.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">{doc}</span>
                    </div>
                    <button className="text-blue-600 hover:text-blue-700">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <ImageIcon className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium text-gray-900">{selectedSolicitud.imagenes} imágenes</span>
                  </div>
                  <button className="text-purple-600 hover:text-purple-700">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Motivo de cambios requeridos */}
            {selectedSolicitud.estado === 'requiere_cambios' && selectedSolicitud.motivoRechazo && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-yellow-900 mb-1">Cambios Requeridos</h4>
                    <p className="text-sm text-yellow-800">{selectedSolicitud.motivoRechazo}</p>
                    {selectedSolicitud.fechaUltimaModificacion && (
                      <p className="text-xs text-yellow-700 mt-2">
                        Última notificación: {new Date(selectedSolicitud.fechaUltimaModificacion).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Acciones */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
            <div className="flex space-x-3">
              {selectedSolicitud.estado === 'pendiente' && (
                <>
                  <button 
                    onClick={() => {
                      setShowChangesModal(true);
                    }}
                    className="flex-1 bg-orange-600 text-white px-4 py-3 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center"
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Solicitar Cambios
                  </button>
                  <button 
                    onClick={() => {
                      setShowRejectModal(true);
                    }}
                    className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Rechazar
                  </button>
                  <button 
                    onClick={() => handleAprobar(selectedSolicitud)}
                    className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aprobar
                  </button>
                </>
              )}
              {selectedSolicitud.estado === 'requiere_cambios' && (
                <button 
                  onClick={() => {
                    console.log('Reenviando notificación');
                    alert('Notificación reenviada');
                  }}
                  className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Reenviar Notificación
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Modal de rechazo
  const ModalRechazo = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Rechazar Solicitud</h3>
          <p className="text-gray-600 text-sm mt-1">Especifica el motivo del rechazo</p>
        </div>
        <div className="p-6">
          <textarea
            value={motivoRechazo}
            onChange={(e) => setMotivoRechazo(e.target.value)}
            placeholder="Explica detalladamente por qué se rechaza esta solicitud..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 resize-none"
            rows="5"
          />
        </div>
        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button
            onClick={() => {
              setShowRejectModal(false);
              setMotivoRechazo('');
            }}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleRechazar}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Rechazar Solicitud
          </button>
        </div>
      </div>
    </div>
  );

  // Modal de cambios requeridos
  const ModalCambios = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Solicitar Cambios</h3>
          <p className="text-gray-600 text-sm mt-1">Indica qué debe corregir el propietario</p>
        </div>
        <div className="p-6">
          <textarea
            value={cambiosRequeridos}
            onChange={(e) => setCambiosRequeridos(e.target.value)}
            placeholder="Detalla los cambios o documentos que faltan..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
            rows="5"
          />
        </div>
        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button
            onClick={() => {
              setShowChangesModal(false);
              setCambiosRequeridos('');
            }}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSolicitarCambios}
            className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Enviar Notificación
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Solicitudes de Salones</h1>
          <p className="text-gray-600">Revisa y aprueba nuevas solicitudes de publicación</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Pendientes:</span>
          <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-bold">
            {stats.pendientes}
          </span>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <FileCheck className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pendientes</p>
              <p className="text-2xl font-bold text-orange-600">{stats.pendientes}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">En Revisión</p>
              <p className="text-2xl font-bold text-blue-600">{stats.enRevision}</p>
            </div>
            <Eye className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Requieren Cambios</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.requierenCambios}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex space-x-4">
        {[
          { id: 'pendiente', label: 'Pendientes', count: stats.pendientes },
          { id: 'en_revision', label: 'En Revisión', count: stats.enRevision },
          { id: 'requiere_cambios', label: 'Requieren Cambios', count: stats.requierenCambios },
          { id: 'todas', label: 'Todas', count: stats.total }
        ].map(filtro => (
          <button
            key={filtro.id}
            onClick={() => setFilterStatus(filtro.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterStatus === filtro.id
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filtro.label} ({filtro.count})
          </button>
        ))}
      </div>

      {/* Lista de solicitudes */}
      <div className="space-y-4">
        {solicitudesFiltradas.map((solicitud) => (
          <div key={solicitud.id} className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden hover:border-purple-200 transition-colors">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{solicitud.nombreSalon}</h3>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      solicitud.estado === 'pendiente' ? 'bg-orange-100 text-orange-800' :
                      solicitud.estado === 'requiere_cambios' ? 'bg-yellow-100 text-yellow-800' :
                      solicitud.estado === 'en_revision' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {solicitud.estado === 'pendiente' ? 'Pendiente' :
                       solicitud.estado === 'requiere_cambios' ? 'Requiere cambios' :
                       solicitud.estado === 'en_revision' ? 'En revisión' : solicitud.estado}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600 flex-wrap gap-4">
                      <div className="flex items-center">
                        <UserCheck className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="font-medium">{solicitud.propietario}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{solicitud.email}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{solicitud.telefono}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{solicitud.ubicacion}</span>
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{solicitud.capacidad} personas</span>
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 mr-1 text-gray-400" />
                        <span className="font-semibold">${solicitud.precioBase}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1 text-gray-400" />
                        <span>Hace {solicitud.diasEspera} días</span>
                      </div>
                      <div className="flex items-center">
                        <ImageIcon className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{solicitud.imagenes} fotos</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Servicios */}
              {solicitud.servicios && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Servicios incluidos:</p>
                  <div className="flex flex-wrap gap-2">
                    {solicitud.servicios.slice(0, 5).map((servicio, index) => (
                      <span key={index} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-full">
                        {servicio}
                      </span>
                    ))}
                    {solicitud.servicios.length > 5 && (
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        +{solicitud.servicios.length - 5} más
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Motivo de cambios requeridos */}
              {solicitud.estado === 'requiere_cambios' && solicitud.motivoRechazo && (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-yellow-900 mb-1">Cambios requeridos:</p>
                      <p className="text-sm text-yellow-800">{solicitud.motivoRechazo}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Acciones */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button 
                  onClick={() => {
                    setSelectedSolicitud(solicitud);
                    setShowModal(true);
                  }}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Ver detalles
                </button>
                
                {solicitud.estado === 'pendiente' && (
                  <>
                    <button 
                      onClick={() => {
                        setSelectedSolicitud(solicitud);
                        setShowChangesModal(true);
                      }}
                      className="px-4 py-2 text-orange-700 bg-orange-100 border border-orange-200 rounded-lg hover:bg-orange-200 transition-colors flex items-center"
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Solicitar cambios
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedSolicitud(solicitud);
                        setShowRejectModal(true);
                      }}
                      className="px-4 py-2 text-red-700 bg-red-100 border border-red-200 rounded-lg hover:bg-red-200 transition-colors flex items-center"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Rechazar
                    </button>
                    <button 
                      onClick={() => handleAprobar(solicitud)}
                      className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Aprobar
                    </button>
                  </>
                )}

                {solicitud.estado === 'requiere_cambios' && (
                  <button 
                    onClick={() => {
                      console.log('Reenviando notificación');
                      alert('Notificación reenviada al propietario');
                    }}
                    className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Reenviar notificación
                  </button>
                )}

                {solicitud.estado === 'en_revision' && (
                  <button 
                    onClick={() => handleAprobar(solicitud)}
                    className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aprobar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {solicitudesFiltradas.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <FileCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay solicitudes</h3>
          <p className="text-gray-600">No se encontraron solicitudes con el filtro seleccionado</p>
        </div>
      )}

      {/* Modales */}
      {showModal && <ModalDetalles />}
      {showRejectModal && <ModalRechazo />}
      {showChangesModal && <ModalCambios />}
    </div>
  );
};

export default SolicitudesAdmin;