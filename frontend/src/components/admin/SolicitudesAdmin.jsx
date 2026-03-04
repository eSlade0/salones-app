import React, { useState, useEffect } from 'react';
import solicitudesApi from '../../api/solicitudesApi';
import {
  FileCheck, Eye, CheckCircle, XCircle, AlertTriangle, Send, Clock,
  Users, DollarSign, MapPin, Phone, Mail, UserCheck, Image as ImageIcon,
  FileText, X, Download, Building2, AlertCircle, Loader2
} from 'lucide-react';

const SolicitudesAdmin = ({ user }) => {
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showChangesModal, setShowChangesModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationData, setNotificationData] = useState({ type: 'success', message: '' });
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [cambiosRequeridos, setCambiosRequeridos] = useState('');
  const [filterStatus, setFilterStatus] = useState('pendiente');

  // Estados para datos de la API
  const [solicitudes, setSolicitudes] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pendientes: 0,
    enRevision: 0,
    requierenCambios: 0,
    aprobados: 0,
    rechazados: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [procesando, setProcesando] = useState(false);

  // Helper para construir ubicación completa
  const getUbicacionCompleta = (solicitud) => {
    const partes = [
      solicitud.localidad,
      solicitud.departamento,
      solicitud.provincia
    ].filter(Boolean);
    return partes.join(', ') || 'Ubicación no especificada';
  };


  // Cargar solicitudes al montar y cuando cambia el filtro
  useEffect(() => {
    cargarSolicitudes();
    cargarEstadisticas();
  }, [filterStatus]);

  const cargarSolicitudes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await solicitudesApi.obtenerSolicitudes(filterStatus);

      // Agregar ubicación completa a cada solicitud y mapear cantidad_fotos a cantidad_imagenes
      const solicitudesConUbicacion = response.data.map(sol => ({
        ...sol,
        ubicacion: getUbicacionCompleta(sol),
        cantidad_imagenes: sol.cantidad_fotos || 0 // Mapear cantidad_fotos del backend
      }));

      setSolicitudes(solicitudesConUbicacion);
    } catch (err) {
      console.error('Error al cargar solicitudes:', err);
      setError(err.message || 'Error al cargar las solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response = await solicitudesApi.obtenerEstadisticas();
      setStats({
        total: parseInt(response.data.total) || 0,
        pendientes: parseInt(response.data.pendientes) || 0,
        enRevision: parseInt(response.data.en_revision) || 0,
        requierenCambios: parseInt(response.data.requiere_cambios) || 0,
        aprobados: parseInt(response.data.aprobados) || 0,
        rechazados: parseInt(response.data.rechazados) || 0
      });
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
    }
  };


  const handleAprobar = async (solicitud) => {
    setSelectedSolicitud(solicitud);
    setShowConfirmModal(true);
  };

  const confirmarAprobacion = async () => {
    try {
      setProcesando(true);
      setShowConfirmModal(false);
      await solicitudesApi.aprobarSalon(selectedSolicitud.id);
      setNotificationData({
        type: 'success',
        message: 'Salón aprobado exitosamente. El propietario recibirá una notificación por email.'
      });
      setShowNotificationModal(true);
      await cargarSolicitudes();
      await cargarEstadisticas();
      if (showModal) {
        setShowModal(false);
        setSelectedSolicitud(null);
      }
    } catch (err) {
      console.error('Error al aprobar:', err);
      setNotificationData({
        type: 'error',
        message: `Error al aprobar: ${err.message || 'Intenta nuevamente'}`
      });
      setShowNotificationModal(true);
    } finally {
      setProcesando(false);
    }
  };

  const handleRechazar = async () => {
    if (!motivoRechazo.trim()) {
      alert('⚠️ Debes especificar un motivo de rechazo');
      return;
    }

    try {
      setProcesando(true);
      await solicitudesApi.rechazarSalon(selectedSolicitud.id, motivoRechazo);
      setShowRejectModal(false);
      setMotivoRechazo('');
      setNotificationData({
        type: 'success',
        message: 'Salón rechazado. El propietario ha sido notificado.'
      });
      setShowNotificationModal(true);
      await cargarSolicitudes();
      await cargarEstadisticas();
      if (showModal) {
        setShowModal(false);
        setSelectedSolicitud(null);
      }
    } catch (err) {
      console.error('Error al rechazar:', err);
      setNotificationData({
        type: 'error',
        message: `Error: ${err.message || 'Intenta nuevamente'}`
      });
      setShowNotificationModal(true);
    } finally {
      setProcesando(false);
    }
  };

  const handleSolicitarCambios = async () => {
    if (!cambiosRequeridos.trim()) {
      alert('⚠️ Debes especificar qué cambios son necesarios');
      return;
    }

    try {
      setProcesando(true);
      await solicitudesApi.solicitarCambios(selectedSolicitud.id, cambiosRequeridos);
      setShowChangesModal(false);
      setCambiosRequeridos('');
      setNotificationData({
        type: 'success',
        message: 'Notificación enviada al propietario con los cambios requeridos.'
      });
      setShowNotificationModal(true);
      await cargarSolicitudes();
      await cargarEstadisticas();
    } catch (err) {
      console.error('Error al solicitar cambios:', err);
      setNotificationData({
        type: 'error',
        message: `Error: ${err.message || 'Intenta nuevamente'}`
      });
      setShowNotificationModal(true);
    } finally {
      setProcesando(false);
    }
  };

  const handleReenviarNotificacion = async (solicitud) => {
    try {
      setProcesando(true);
      await solicitudesApi.solicitarCambios(
        solicitud.id,
        solicitud.motivo_rechazo || 'Recordatorio: Por favor revisa los cambios solicitados.'
      );
      setNotificationData({
        type: 'success',
        message: 'Notificación reenviada exitosamente'
      });
      setShowNotificationModal(true);
    } catch (err) {
      console.error('Error al reenviar:', err);
      setNotificationData({
        type: 'error',
        message: `Error: ${err.message}`
      });
      setShowNotificationModal(true);
    } finally {
      setProcesando(false);
    }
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
                <h2 className="text-2xl font-bold text-gray-900">{selectedSolicitud.nombre}</h2>
                <p className="text-gray-600">Detalles completos de la solicitud</p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedSolicitud(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={procesando}
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Estado */}
            <div className={`p-4 rounded-xl border-2 ${selectedSolicitud.estado_aprobacion === 'pendiente' ? 'bg-orange-50 border-orange-200' :
              selectedSolicitud.estado_aprobacion === 'requiere_cambios' ? 'bg-yellow-50 border-yellow-200' :
                selectedSolicitud.estado_aprobacion === 'en_revision' ? 'bg-blue-50 border-blue-200' :
                  'bg-gray-50 border-gray-200'
              }`}>
              <div className="flex items-center justify-between">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${selectedSolicitud.estado_aprobacion === 'pendiente' ? 'bg-orange-100 text-orange-800' :
                  selectedSolicitud.estado_aprobacion === 'requiere_cambios' ? 'bg-yellow-100 text-yellow-800' :
                    selectedSolicitud.estado_aprobacion === 'en_revision' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                  }`}>
                  {selectedSolicitud.estado_aprobacion === 'pendiente' ? 'Pendiente de revisión' :
                    selectedSolicitud.estado_aprobacion === 'requiere_cambios' ? 'Requiere cambios' :
                      selectedSolicitud.estado_aprobacion === 'en_revision' ? 'En revisión' :
                        selectedSolicitud.estado_aprobacion}
                </span>
                <div className="text-sm text-gray-600">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Hace {selectedSolicitud.diasEspera || 0} días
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
                  <span className="text-sm font-medium text-gray-900">
                    {selectedSolicitud.propietario_nombre_completo || selectedSolicitud.propietario_nombre || 'No disponible'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {selectedSolicitud.propietario_email || 'No disponible'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {selectedSolicitud.propietario_telefono || 'No disponible'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    Solicitud: {selectedSolicitud.fecha_solicitud
                      ? new Date(selectedSolicitud.fecha_solicitud).toLocaleDateString()
                      : 'No disponible'}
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
                    {selectedSolicitud.direccion && (
                      <p className="text-xs text-gray-600 mt-1">{selectedSolicitud.direccion}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-600">Capacidad</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {selectedSolicitud.capacidad} personas
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-600">Precio Desde</p>
                      <p className="text-sm font-semibold text-gray-900">
                        ${selectedSolicitud.precio_base}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Descripción */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Descripción</h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                {selectedSolicitud.descripcion || 'Sin descripción'}
              </p>
            </div>

            {/* Servicios */}
            {selectedSolicitud.servicios && selectedSolicitud.servicios.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Servicios Incluidos</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedSolicitud.servicios.map((servicio, index) => (
                    <span key={index} className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm rounded-full">
                      {servicio.nombre}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Imágenes */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <ImageIcon className="w-5 h-5 mr-2 text-purple-600" />
                Imágenes del Salón ({selectedSolicitud.cantidad_imagenes || 0})
              </h3>
              {selectedSolicitud.imagenes && selectedSolicitud.imagenes.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {selectedSolicitud.imagenes.map((imagen) => (
                    <div key={imagen.id} className="relative group">
                      <img
                        src={imagen.url}
                        alt="Foto del salón"
                        className="w-full h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-purple-400 transition-colors"
                      />
                      {imagen.es_principal && (
                        <div className="absolute top-2 left-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full font-semibold">
                          Principal
                        </div>
                      )}
                      <a
                        href={imagen.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity rounded-lg flex items-center justify-center"
                      >
                        <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">No hay imágenes adjuntas</p>
                </div>
              )}
            </div>


            {/* Motivo de cambios requeridos */}
            {selectedSolicitud.estado_aprobacion === 'requiere_cambios' && selectedSolicitud.cambios_requeridos && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-yellow-900 mb-1">Cambios Requeridos</h4>
                    <p className="text-sm text-yellow-800">{selectedSolicitud.cambios_requeridos}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Motivo de rechazo */}
          {selectedSolicitud.estado_aprobacion === 'rechazado' && selectedSolicitud.motivo_rechazo && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start">
                <XCircle className="w-5 h-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-red-900 mb-1">Motivo de Rechazo</h4>
                  <p className="text-sm text-red-800">{selectedSolicitud.motivo_rechazo}</p>
                </div>
              </div>
            </div>
          )}

          {/* Acciones */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
            <div className="flex space-x-3">
              {selectedSolicitud.estado_aprobacion === 'pendiente' && (
                <>
                  <button
                    onClick={() => setShowChangesModal(true)}
                    disabled={procesando}
                    className="flex-1 bg-orange-600 text-white px-4 py-3 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <AlertTriangle className="w-4 h-4 mr-2" />}
                    Solicitar Cambios
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={procesando}
                    className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Rechazar
                  </button>
                  <button
                    onClick={() => handleAprobar(selectedSolicitud)}
                    disabled={procesando}
                    className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aprobar
                  </button>
                </>
              )}
              {selectedSolicitud.estado_aprobacion === 'requiere_cambios' && (
                <button
                  onClick={() => handleReenviarNotificacion(selectedSolicitud)}
                  disabled={procesando}
                  className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center disabled:opacity-50"
                >
                  {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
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
            disabled={procesando}
          />
        </div>
        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button
            onClick={() => {
              setShowRejectModal(false);
              setMotivoRechazo('');
            }}
            disabled={procesando}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleRechazar}
            disabled={procesando}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center"
          >
            {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Rechazar Solicitud
          </button>
        </div>
      </div>
    </div>
  );

  // Modal de cambios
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
            disabled={procesando}
          />
        </div>
        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button
            onClick={() => {
              setShowChangesModal(false);
              setCambiosRequeridos('');
            }}
            disabled={procesando}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSolicitarCambios}
            disabled={procesando}
            className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center justify-center"
          >
            {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Enviar Notificación
          </button>
        </div>
      </div>
    </div>
  );

  // Modal de confirmación para aprobar
  const ModalConfirmacion = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
            Aprobar Salón
          </h3>
          <p className="text-gray-600 text-center mb-4">
            ¿Estás seguro de aprobar el salón <span className="font-semibold">"{selectedSolicitud?.nombre}"</span>?
          </p>
          <p className="text-sm text-gray-500 text-center mb-6">
            El propietario recibirá una notificación por email confirmando la aprobación.
          </p>
        </div>
        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button
            onClick={() => {
              setShowConfirmModal(false);
              setSelectedSolicitud(null);
            }}
            disabled={procesando}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={confirmarAprobacion}
            disabled={procesando}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
          >
            {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
            Aprobar
          </button>
        </div>
      </div>
    </div>
  );

  // Modal de notificación (éxito o error)
  const ModalNotificacion = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="p-6">
          <div className={`flex items-center justify-center w-16 h-16 rounded-full mx-auto mb-4 ${notificationData.type === 'success' ? 'bg-green-100' : 'bg-red-100'
            }`}>
            {notificationData.type === 'success' ? (
              <CheckCircle className="w-10 h-10 text-green-600" />
            ) : (
              <XCircle className="w-10 h-10 text-red-600" />
            )}
          </div>
          <h3 className={`text-xl font-bold text-center mb-2 ${notificationData.type === 'success' ? 'text-green-900' : 'text-red-900'
            }`}>
            {notificationData.type === 'success' ? '¡Éxito!' : 'Error'}
          </h3>
          <p className="text-gray-600 text-center mb-6">
            {notificationData.message}
          </p>
        </div>
        <div className="p-6 border-t border-gray-200">
          <button
            onClick={() => setShowNotificationModal(false)}
            className={`w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity ${notificationData.type === 'success' ? 'bg-green-600' : 'bg-red-600'
              }`}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );

  if (loading && solicitudes.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        <span className="ml-3 text-gray-600">Cargando solicitudes...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <p className="text-red-800">Error: {error}</p>
        <button
          onClick={cargarSolicitudes}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Reintentar
        </button>
      </div>
    );
  }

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
      <div className="flex space-x-4 overflow-x-auto pb-2">
        {[
          { id: 'pendiente', label: 'Pendientes', count: stats.pendientes },
          { id: 'en_revision', label: 'En Revisión', count: stats.enRevision },
          { id: 'requiere_cambios', label: 'Requieren Cambios', count: stats.requierenCambios },
          { id: 'todas', label: 'Todas', count: stats.total }
        ].map(filtro => (
          <button
            key={filtro.id}
            onClick={() => setFilterStatus(filtro.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${filterStatus === filtro.id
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
        {solicitudes.map((solicitud) => (
          <div key={solicitud.id} className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden hover:border-purple-200 transition-colors">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{solicitud.nombre}</h3>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${solicitud.estado_aprobacion === 'pendiente' ? 'bg-orange-100 text-orange-800' :
                      solicitud.estado_aprobacion === 'requiere_cambios' ? 'bg-yellow-100 text-yellow-800' :
                        solicitud.estado_aprobacion === 'en_revision' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                      }`}>
                      {solicitud.estado_aprobacion === 'pendiente' ? 'Pendiente' :
                        solicitud.estado_aprobacion === 'requiere_cambios' ? 'Requiere cambios' :
                          solicitud.estado_aprobacion === 'en_revision' ? 'En revisión' :
                            solicitud.estado_aprobacion}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600 flex-wrap gap-4">
                      <div className="flex items-center">
                        <UserCheck className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="font-medium">{solicitud.propietario_nombre}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{solicitud.propietario_email}</span>
                      </div>
                      {solicitud.propietario_telefono && (
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 mr-1 text-gray-400" />
                          <span>{solicitud.propietario_telefono}</span>
                        </div>
                      )}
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
                        <span className="font-semibold">${solicitud.precio_base}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1 text-gray-400" />
                        <span>Hace {solicitud.diasEspera || 0} días</span>
                      </div>
                      <div className="flex items-center">
                        <ImageIcon className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{solicitud.cantidad_imagenes || 0} fotos</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Servicios */}
              {solicitud.servicios && solicitud.servicios.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Servicios incluidos:</p>
                  <div className="flex flex-wrap gap-2">
                    {solicitud.servicios.slice(0, 5).map((servicio, index) => (
                      <span key={index} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-full">
                        {servicio.nombre}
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
              {solicitud.estado_aprobacion === 'requiere_cambios' && solicitud.cambios_requeridos && (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-yellow-900 mb-1">Cambios requeridos:</p>
                      <p className="text-sm text-yellow-800">{solicitud.cambios_requeridos}</p>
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

                {solicitud.estado_aprobacion === 'pendiente' && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedSolicitud(solicitud);
                        setShowChangesModal(true);
                      }}
                      disabled={procesando}
                      className="px-4 py-2 text-orange-700 bg-orange-100 border border-orange-200 rounded-lg hover:bg-orange-200 transition-colors flex items-center disabled:opacity-50"
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Solicitar cambios
                    </button>
                    <button
                      onClick={() => {
                        setSelectedSolicitud(solicitud);
                        setShowRejectModal(true);
                      }}
                      disabled={procesando}
                      className="px-4 py-2 text-red-700 bg-red-100 border border-red-200 rounded-lg hover:bg-red-200 transition-colors flex items-center disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Rechazar
                    </button>
                    <button
                      onClick={() => handleAprobar(solicitud)}
                      disabled={procesando}
                      className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50"
                    >
                      {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                      Aprobar
                    </button>
                  </>
                )}

                {solicitud.estado_aprobacion === 'requiere_cambios' && (
                  <button
                    onClick={() => handleReenviarNotificacion(solicitud)}
                    disabled={procesando}
                    className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50"
                  >
                    {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                    Reenviar notificación
                  </button>
                )}

                {solicitud.estado_aprobacion === 'en_revision' && (
                  <button
                    onClick={() => handleAprobar(solicitud)}
                    disabled={procesando}
                    className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50"
                  >
                    {procesando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                    Aprobar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {solicitudes.length === 0 && !loading && (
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
      {showConfirmModal && <ModalConfirmacion />}
      {showNotificationModal && <ModalNotificacion />}
    </div>
  );
};

export default SolicitudesAdmin;