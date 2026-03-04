import React, { useState } from 'react';
import { reportesApi } from '../../api/reportesApi';
import { mensajesApi } from '../../api/mensajesApi';
import { useToast } from '../../hooks/useToast';
import { useAuth } from '../../contexts/AuthContext';
import {
  MessageSquare,
  Flag,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Printer,
  Download,
  Ban,
  UserX,
  X,
  AlertTriangle,
  Shield,
  FileText,
  Send
} from 'lucide-react';

const ModeracionAdmin = ({ user }) => {
  const { showToast } = useToast();
  const [selectedReporte, setSelectedReporte] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showConversacionModal, setShowConversacionModal] = useState(false);
  const [selectedConversacion, setSelectedConversacion] = useState(null);
  const [filterStatus, setFilterStatus] = useState('pendiente');
  const [accionSeleccionada, setAccionSeleccionada] = useState('');
  const [notasAccion, setNotasAccion] = useState('');
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [conversacionData, setConversacionData] = useState(null);

  React.useEffect(() => {
    cargarReportes();
  }, []);

  const parsearReporte = (descripcion) => {
    if (!descripcion) return { contexto: '', mensajes: [], tieneMensajes: false };

    const separador = '--- MENSAJES REPORTADOS ---';
    const partes = descripcion.split(separador);

    if (partes.length > 1) {
      const contexto = partes[0].trim();
      const mensajesRaw = partes[1].trim();
      // Filtrar líneas vacías usando regex para saltos de línea
      const mensajes = mensajesRaw.split(/\r?\n/).filter(m => m.trim().length > 0);
      return { contexto, mensajes, tieneMensajes: true };
    }

    return { contexto: descripcion, mensajes: [], tieneMensajes: false };
  };

  const cargarReportes = async () => {
    try {
      setLoading(true);
      const data = await reportesApi.obtenerReportes();

      const reportesFormateados = data.map(r => {
        // Calcular conteo de mensajes basado en la descripción
        let count = 0;
        if (r.descripcion && r.descripcion.includes('--- MENSAJES REPORTADOS ---')) {
          const partes = r.descripcion.split('--- MENSAJES REPORTADOS ---');
          if (partes[1]) {
            const contenidoMensajes = partes[1].trim();
            // Usar regex para soportar diferentes saltos de línea y filtrar líneas vacías
            const lineas = contenidoMensajes.split(/\r?\n/).filter(m => m.trim().length > 0);
            count = lineas.length;
          }
        }

        return {
          ...r,
          fecha: r.created_at,
          mensajesReportados: count
        };
      });
      setReportes(reportesFormateados);
    } catch (error) {
      console.error('Error al cargar reportes:', error);
      showToast('Error al cargar los reportes', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cargarConversacion = async (conversacionId) => {
    try {
      const msgs = await mensajesApi.obtenerMensajes(conversacionId);
      setConversacionData({
        id: conversacionId,
        mensajes: msgs.map(m => ({
          id: m.id,
          usuario: `${m.remitente_nombre || ''} ${m.remitente_apellido || ''}`.trim(),
          texto: m.mensaje,
          fecha: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          flagged: false,
          tipo: 'normal'
        })),
        participantes: []
      });
    } catch (error) {
      console.error('Error al cargar conversación:', error);
      showToast('No se pudo cargar la conversación completa', 'error');
      setConversacionData(null);
    }
  };


  const reportesFiltrados = reportes.filter(r =>
    filterStatus === 'todos' || r.estado === filterStatus
  );

  const stats = {
    total: reportes.length,
    pendientes: reportes.filter(r => r.estado === 'pendiente').length,
    enRevision: reportes.filter(r => r.estado === 'en_revision').length,
    resueltos: reportes.filter(r => r.estado === 'resuelto').length,
    prioridadAlta: reportes.filter(r => r.prioridad === 'alta' && r.estado !== 'resuelto').length
  };

  const handleResolverReporte = async () => {
    if (!accionSeleccionada) {
      showToast('Debes seleccionar una acción', 'error');
      return;
    }

    try {
      await reportesApi.resolverReporte(selectedReporte.id, {
        estado: 'resuelto',
        resolucion: notasAccion || accionSeleccionada,
        accion_tomada: accionSeleccionada
      });

      showToast('Reporte resuelto exitosamente', 'success');
      setShowModal(false);
      setAccionSeleccionada('');
      setNotasAccion('');
      cargarReportes();
    } catch (error) {
      console.error('Error al resolver reporte:', error);
      showToast('Error al resolver el reporte', 'error');
    }
  };

  const handleRechazarReporte = async () => {
    if (window.confirm('¿Estás seguro de rechazar este reporte? Esto indicará que no se encontró evidencia de violación.')) {
      try {
        await reportesApi.resolverReporte(selectedReporte.id, {
          estado: 'resuelto',
          resolucion: 'Reporte rechazado: Sin evidencia suficiente',
          accion_tomada: 'sin_accion'
        });

        showToast('Reporte rechazado', 'success');
        setShowModal(false);
        cargarReportes();
      } catch (error) {
        console.error('Error al rechazar reporte:', error);
        showToast('Error al rechazar el reporte', 'error');
      }
    }
  };

  const imprimirConversacion = () => {
    window.print();
  };

  const exportarConversacion = () => {
    const conv = conversacionData;
    if (!conv) return;
    const texto = conv.mensajes.map(m =>
      `[${m.fecha}] ${m.usuario}: ${m.texto}`
    ).join('\n');

    const blob = new Blob([texto], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conversacion_${conv.id}.txt`;
    a.click();
  };

  // Render del modal de detalles del reporte
  const renderModalDetallesReporte = () => {
    if (!selectedReporte) return null;

    const { contexto, mensajes, tieneMensajes } = parsearReporte(selectedReporte.descripcion);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl z-10">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Detalles del Reporte #{selectedReporte.id}</h2>
                <p className="text-gray-600">Revisión y resolución</p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedReporte(null);
                  setAccionSeleccionada('');
                  setNotasAccion('');
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Cerrar"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Estado y prioridad */}
            <div className="flex items-center space-x-3">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${selectedReporte.estado === 'pendiente' ? 'bg-red-100 text-red-800' :
                selectedReporte.estado === 'en_revision' ? 'bg-orange-100 text-orange-800' :
                  'bg-green-100 text-green-800'
                }`}>
                {selectedReporte.estado === 'pendiente' ? 'Pendiente' :
                  selectedReporte.estado === 'en_revision' ? 'En revisión' : 'Resuelto'}
              </span>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${selectedReporte.prioridad === 'alta' ? 'bg-red-100 text-red-800' :
                selectedReporte.prioridad === 'media' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                Prioridad {selectedReporte.prioridad}
              </span>
            </div>

            {/* Información del reporte */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-red-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Reportante</h3>
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-gray-900">{selectedReporte.reportante}</p>
                  <p className="text-gray-600">{selectedReporte.reportante_email}</p>
                  <p className="text-xs text-gray-500">
                    Tipo: {selectedReporte.tipoReportante === 'propietario' ? 'Propietario' : 'Cliente'}
                  </p>
                </div>
              </div>

              <div className="bg-orange-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Reportado</h3>
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-gray-900">
                    {selectedReporte.reportado || 'Usuario Desconocido / Eliminado'}
                  </p>
                  <p className="text-gray-600">{selectedReporte.reportado_email}</p>
                  <p className="text-xs text-gray-500">
                    Tipo: {selectedReporte.tipoReportado === 'propietario' ? 'Propietario' : 'Cliente'}
                  </p>
                </div>
              </div>
            </div>

            {/* Motivo y descripción */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
                Motivo: {selectedReporte.motivo}
              </h3>

              <div className="mt-3">
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  {selectedReporte.tipo_reporte === 'resena' ? 'Contenido de la reseña reportada:' : 'Descripción del problema:'}
                </p>
                <p className={`text-gray-700 text-sm leading-relaxed whitespace-pre-wrap ${selectedReporte.tipo_reporte === 'resena' ? 'p-3 bg-white border border-gray-200 rounded-lg italic' : ''}`}>
                  {selectedReporte.tipo_reporte === 'resena' ? (selectedReporte.resena_contenido || contexto) : contexto}
                </p>
              </div>

              {tieneMensajes && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center">
                    <MessageSquare className="w-4 h-4 mr-1" />
                    Mensajes Reportados
                  </h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto bg-white rounded-lg border border-gray-200 p-2">
                    {mensajes.map((msg, i) => (
                      <div key={i} className="p-3 rounded bg-gray-50 border border-gray-100 text-sm">
                        <p className="text-gray-800 whitespace-pre-wrap leading-snug">{msg}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Información adicional */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Fecha del reporte</p>
                <p className="text-sm font-semibold text-gray-900">
                  {new Date(selectedReporte.fecha).toLocaleString()}
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Mensajes reportados</p>
                <p className="text-sm font-semibold text-gray-900">
                  {selectedReporte.mensajesReportados}
                </p>
              </div>
            </div>

            {/* Conversación */}
            {selectedReporte.tipo_reporte !== 'resena' && selectedReporte.conversacion_id && (
              <div className="border-t border-gray-200 pt-4">
                <button
                  onClick={() => {
                    setSelectedConversacion(selectedReporte.conversacion_id);
                    cargarConversacion(selectedReporte.conversacion_id);
                    setShowConversacionModal(true);
                  }}
                  className="w-full bg-purple-100 text-purple-700 px-4 py-3 rounded-lg hover:bg-purple-200 transition-colors flex items-center justify-center font-medium"
                >
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Ver conversación completa en contexto
                </button>
              </div>
            )}

            {/* Resolución si ya está resuelto */}
            {selectedReporte.estado === 'resuelto' && selectedReporte.resolucion && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <h3 className="font-semibold text-green-900 mb-2 flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Resolución
                </h3>
                <p className="text-sm text-green-800 mb-2">{selectedReporte.resolucion}</p>
                <p className="text-xs text-green-700">
                  Fecha: {new Date(selectedReporte.fechaResolucion || selectedReporte.updated_at).toLocaleString()}
                </p>
                <p className="text-xs text-green-700">
                  Acción: {selectedReporte.accionTomada}
                </p>
              </div>
            )}

            {/* Acciones para reportes pendientes */}
            {selectedReporte.estado !== 'resuelto' && (
              <div className="border-t border-gray-200 pt-4 space-y-4">
                <h3 className="font-semibold text-gray-900">Acciones a tomar</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Selecciona una acción
                  </label>
                  <select
                    value={accionSeleccionada}
                    onChange={(e) => setAccionSeleccionada(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">-- Selecciona --</option>
                    <option value="advertencia">Enviar advertencia al usuario</option>
                    <option value="suspension_temporal">Suspensión temporal (7 días)</option>
                    <option value="suspension_permanente">Suspensión permanente</option>
                    {selectedReporte.tipo_reporte === 'resena' ? (
                      <option value="eliminar_resena">Eliminar reseña</option>
                    ) : (
                      <option value="eliminar_mensajes">Eliminar mensajes ofensivos</option>
                    )}
                    <option value="sin_accion">Sin acción - Falsa alarma</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notas de la resolución
                  </label>
                  <textarea
                    value={notasAccion}
                    onChange={(e) => setNotasAccion(e.target.value)}
                    placeholder="Describe la acción tomada y las razones..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 resize-none"
                    rows="4"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer con acciones */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
            {selectedReporte.estado !== 'resuelto' ? (
              <div className="flex space-x-3">
                <button
                  onClick={handleRechazarReporte}
                  className="flex-1 bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Rechazar Reporte
                </button>
                <button
                  onClick={handleResolverReporte}
                  className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Resolver y Aplicar Acción
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedReporte(null);
                }}
                className="w-full bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cerrar
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };


  // Render del modal de conversación
  const renderModalConversacion = () => {
    if (!conversacionData) return null;
    const conv = conversacionData;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl z-10">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Conversación</h2>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={exportarConversacion}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Exportar"
                >
                  <Download className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setShowConversacionModal(false);
                    setSelectedConversacion(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {conv.mensajes.map((mensaje) => (
              <div
                key={mensaje.id}
                className={`p-4 rounded-lg ${mensaje.flagged
                  ? 'bg-red-50 border-2 border-red-200'
                  : 'bg-gray-50'
                  }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-gray-900">{mensaje.usuario}</span>
                    {mensaje.flagged && (
                      <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full font-bold flex items-center">
                        <Flag className="w-3 h-3 mr-1" />
                        REPORTADO
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">{mensaje.fecha}</span>
                </div>
                <p className="text-gray-700">{mensaje.texto}</p>
              </div>
            ))}
          </div>

          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
            <button
              onClick={() => {
                setShowConversacionModal(false);
                setSelectedConversacion(null);
              }}
              className="w-full bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Moderación de Chats</h1>
          <p className="text-gray-600">Gestiona reportes y supervisa las conversaciones</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Reportes pendientes:</span>
          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-bold">
            {stats.pendientes}
          </span>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Reportes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Flag className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pendientes</p>
              <p className="text-2xl font-bold text-red-600">{stats.pendientes}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">En Revisión</p>
              <p className="text-2xl font-bold text-orange-600">{stats.enRevision}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Resueltos</p>
              <p className="text-2xl font-bold text-green-600">{stats.resueltos}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-red-200 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">Prioridad Alta</p>
              <p className="text-2xl font-bold text-red-700">{stats.prioridadAlta}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex space-x-4">
        {[
          { id: 'pendiente', label: 'Pendientes', count: stats.pendientes },
          { id: 'en_revision', label: 'En Revisión', count: stats.enRevision },
          { id: 'resuelto', label: 'Resueltos', count: stats.resueltos },
          { id: 'todos', label: 'Todos', count: stats.total }
        ].map(filtro => (
          <button
            key={filtro.id}
            onClick={() => setFilterStatus(filtro.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === filtro.id
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
          >
            {filtro.label} ({filtro.count})
          </button>
        ))}
      </div>

      {/* Lista de reportes */}
      <div className="space-y-4">
        {reportesFiltrados.map((reporte) => (
          <div
            key={reporte.id}
            className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden hover:shadow-md transition-all ${reporte.prioridad === 'alta' ? 'border-red-200' : 'border-gray-200'
              }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center">
                      <Flag className="w-5 h-5 mr-2 text-red-500" />
                      Reporte #{reporte.id} ({reporte.tipo_reporte === 'resena' ? 'Reseña' : 'Chat'}) - {reporte.motivo.substring(0, 30)}{reporte.motivo.length > 30 ? '...' : ''}
                    </h3>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${reporte.estado === 'pendiente' ? 'bg-red-100 text-red-800' :
                      reporte.estado === 'en_revision' ? 'bg-orange-100 text-orange-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                      {reporte.estado === 'pendiente' ? 'Pendiente' :
                        reporte.estado === 'en_revision' ? 'En revisión' : 'Resuelto'}
                    </span>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${reporte.prioridad === 'alta' ? 'bg-red-100 text-red-800' :
                      reporte.prioridad === 'media' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                      {reporte.prioridad === 'alta' ? '🔴 Alta' :
                        reporte.prioridad === 'media' ? '🟡 Media' : '🔵 Baja'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Reportante</p>
                      <p className="text-sm font-semibold text-gray-900">{reporte.reportante}</p>
                      <p className="text-xs text-gray-500">{reporte.reportante_email}</p>
                      <p className="text-xs text-gray-500">
                        {reporte.tipoReportante === 'propietario' ? 'Propietario' : 'Cliente'}
                      </p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Reportado ({reporte.tipoReportado})</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {reporte.reportado || 'Usuario Desconocido / Eliminado'}
                      </p>
                      <p className="text-xs text-gray-500">{reporte.reportado_email}</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <p className="text-sm text-gray-700 line-clamp-2">{reporte.descripcion}</p>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1 text-gray-400" />
                      <span>{new Date(reporte.fecha).toLocaleString()}</span>
                    </div>
                    {reporte.tipo_reporte !== 'resena' && (
                      <div className="flex items-center">
                        <MessageSquare className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{reporte.mensajesReportados} mensajes</span>
                      </div>
                    )}
                  </div>

                  {reporte.estado === 'resuelto' && reporte.resolucion && (
                    <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-xs font-semibold text-green-900 mb-1">✓ Resolución:</p>
                      <p className="text-sm text-green-800">{reporte.resolucion}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Acciones */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                {reporte.tipo_reporte !== 'resena' && reporte.conversacion_id && (
                  <button
                    onClick={() => {
                      setSelectedConversacion(reporte.conversacion_id);
                      cargarConversacion(reporte.conversacion_id);
                      setShowConversacionModal(true);
                    }}
                    className="px-4 py-2 text-purple-700 bg-purple-100 border border-purple-200 rounded-lg hover:bg-purple-200 transition-colors flex items-center"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Ver conversación
                  </button>
                )}

                <button
                  onClick={() => {
                    setSelectedReporte(reporte);
                    setShowModal(true);
                  }}
                  className="px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors flex items-center"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {reporte.estado === 'resuelto' ? 'Ver detalles' : 'Revisar y resolver'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {reportesFiltrados.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay reportes</h3>
          <p className="text-gray-600">
            {filterStatus === 'pendiente'
              ? 'No hay reportes pendientes de revisión'
              : 'No se encontraron reportes con el filtro seleccionado'}
          </p>
        </div>
      )}

      {/* Modales */}
      {showModal && renderModalDetallesReporte()}
      {showConversacionModal && renderModalConversacion()}
    </div>
  );
};

export default ModeracionAdmin;