import React, { useState } from 'react';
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
  const [selectedReporte, setSelectedReporte] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showConversacionModal, setShowConversacionModal] = useState(false);
  const [selectedConversacion, setSelectedConversacion] = useState(null);
  const [filterStatus, setFilterStatus] = useState('pendiente');
  const [accionSeleccionada, setAccionSeleccionada] = useState('');
  const [notasAccion, setNotasAccion] = useState('');

  // Datos simulados de reportes
  const reportes = [
    {
      id: 1,
      reportante: "María González",
      reportanteId: 1,
      reportanteEmail: "maria@email.com",
      reportado: "Carlos Ruiz",
      reportadoId: 2,
      reportadoEmail: "carlos@email.com",
      tipoReportado: "propietario",
      motivo: "Lenguaje inapropiado",
      descripcion: "El propietario usó lenguaje ofensivo durante la negociación del precio del salón. Me sentí intimidada y creo que esto va contra las políticas de la plataforma.",
      fecha: "2024-12-15T14:30:00",
      estado: "pendiente",
      prioridad: "alta",
      conversacionId: "conv_123",
      mensajesReportados: 3,
      evidencia: ["Captura 1", "Captura 2"]
    },
    {
      id: 2,
      reportante: "Laura Díaz",
      reportanteId: 5,
      reportanteEmail: "laura@email.com",
      reportado: "Pedro Sánchez",
      reportadoId: 10,
      reportadoEmail: "pedro@email.com",
      tipoReportado: "cliente",
      motivo: "Spam",
      descripcion: "El usuario envía mensajes repetitivos sin sentido y no relacionados con el servicio. Parece ser un bot o alguien intentando molestar.",
      fecha: "2024-12-14T10:15:00",
      estado: "en_revision",
      prioridad: "media",
      conversacionId: "conv_456",
      mensajesReportados: 8,
      evidencia: []
    },
    {
      id: 3,
      reportante: "Ana Martín",
      reportanteId: 3,
      reportanteEmail: "ana@email.com",
      reportado: "Juan Pérez",
      reportadoId: 15,
      reportadoEmail: "juan@email.com",
      tipoReportado: "propietario",
      motivo: "Información engañosa",
      descripcion: "El propietario prometió servicios que no están disponibles en el salón. Las fotos no coinciden con la realidad.",
      fecha: "2024-12-13T16:45:00",
      estado: "resuelto",
      prioridad: "alta",
      conversacionId: "conv_789",
      mensajesReportados: 5,
      resolucion: "Se suspendió temporalmente al propietario y se le solicitó actualizar la información del salón",
      fechaResolucion: "2024-12-14T10:00:00",
      accionTomada: "suspension_temporal",
      evidencia: ["Foto falsa 1", "Foto falsa 2"]
    },
    {
      id: 4,
      reportante: "Roberto García",
      reportanteId: 20,
      reportanteEmail: "roberto@email.com",
      reportado: "Sofía López",
      reportadoId: 25,
      reportadoEmail: "sofia@email.com",
      tipoReportado: "cliente",
      motivo: "Acoso",
      descripcion: "La usuaria envía mensajes inapropiados con contenido de acoso después de que le informé que el salón no estaba disponible.",
      fecha: "2024-12-15T09:20:00",
      estado: "pendiente",
      prioridad: "alta",
      conversacionId: "conv_101",
      mensajesReportados: 6,
      evidencia: ["Mensajes inapropiados"]
    }
  ];

  // Conversaciones simuladas
  const conversaciones = {
    conv_123: {
      id: "conv_123",
      participantes: ["María González", "Carlos Ruiz"],
      mensajes: [
        { id: 1, usuario: "María González", texto: "Hola, quisiera reservar para el 20 de diciembre", fecha: "14:25", tipo: "normal" },
        { id: 2, usuario: "Carlos Ruiz", texto: "Hola María, claro que sí. ¿Para cuántas personas?", fecha: "14:26", tipo: "normal" },
        { id: 3, usuario: "María González", texto: "Para 80 personas aproximadamente. ¿Cuál sería el precio?", fecha: "14:28", tipo: "normal" },
        { id: 4, usuario: "Carlos Ruiz", texto: "El precio base es $3500 pero como veo que sos medio exigente te lo dejo en $4000", fecha: "14:30", tipo: "reportado", flagged: true },
        { id: 5, usuario: "María González", texto: "Disculpe, no entiendo por qué sube el precio", fecha: "14:31", tipo: "normal" },
        { id: 6, usuario: "Carlos Ruiz", texto: "Porque la gente como vos siempre reclama todo", fecha: "14:32", tipo: "reportado", flagged: true },
        { id: 7, usuario: "María González", texto: "Me parece una falta de respeto", fecha: "14:33", tipo: "normal" }
      ]
    },
    conv_456: {
      id: "conv_456",
      participantes: ["Laura Díaz", "Pedro Sánchez"],
      mensajes: [
        { id: 1, usuario: "Pedro Sánchez", texto: "Hola hola hola", fecha: "10:10", tipo: "reportado", flagged: true },
        { id: 2, usuario: "Laura Díaz", texto: "Hola, ¿en qué puedo ayudarte?", fecha: "10:12", tipo: "normal" },
        { id: 3, usuario: "Pedro Sánchez", texto: "Reserva reserva reserva", fecha: "10:13", tipo: "reportado", flagged: true },
        { id: 4, usuario: "Laura Díaz", texto: "Por favor, necesito que seas más específico", fecha: "10:15", tipo: "normal" },
        { id: 5, usuario: "Pedro Sánchez", texto: "Si si si si si", fecha: "10:16", tipo: "reportado", flagged: true },
        { id: 6, usuario: "Pedro Sánchez", texto: "Cuando cuando cuando", fecha: "10:17", tipo: "reportado", flagged: true },
        { id: 7, usuario: "Laura Díaz", texto: "Si no me explicas qué necesitas, no puedo ayudarte", fecha: "10:18", tipo: "normal" },
        { id: 8, usuario: "Pedro Sánchez", texto: "Jajajaja jajaja", fecha: "10:19", tipo: "reportado", flagged: true }
      ]
    },
    conv_789: {
      id: "conv_789",
      participantes: ["Ana Martín", "Juan Pérez"],
      mensajes: [
        { id: 1, usuario: "Ana Martín", texto: "Hola, vi su salón y me interesa", fecha: "16:40", tipo: "normal" },
        { id: 2, usuario: "Juan Pérez", texto: "Perfecto! Tenemos todo incluido: DJ, catering, decoración premium", fecha: "16:41", tipo: "reportado", flagged: true },
        { id: 3, usuario: "Ana Martín", texto: "Excelente! ¿El DJ está incluido en el precio base?", fecha: "16:43", tipo: "normal" },
        { id: 4, usuario: "Juan Pérez", texto: "Sí, todo incluido. Las fotos que ves son del último evento", fecha: "16:44", tipo: "reportado", flagged: true },
        { id: 5, usuario: "Ana Martín", texto: "Perfecto, voy a reservar entonces", fecha: "16:45", tipo: "normal" }
      ]
    },
    conv_101: {
      id: "conv_101",
      participantes: ["Roberto García", "Sofía López"],
      mensajes: [
        { id: 1, usuario: "Sofía López", texto: "Hola! Me interesa tu salón para febrero", fecha: "09:15", tipo: "normal" },
        { id: 2, usuario: "Roberto García", texto: "Hola Sofía, lamentablemente febrero está completo", fecha: "09:17", tipo: "normal" },
        { id: 3, usuario: "Sofía López", texto: "Pero yo sé que puedes hacer una excepción para mí", fecha: "09:18", tipo: "reportado", flagged: true },
        { id: 4, usuario: "Roberto García", texto: "Lo siento, no puedo cancelar reservas confirmadas", fecha: "09:20", tipo: "normal" },
        { id: 5, usuario: "Sofía López", texto: "Sos muy lindo, seguro podemos arreglar algo más personal", fecha: "09:21", tipo: "reportado", flagged: true },
        { id: 6, usuario: "Roberto García", texto: "Por favor, mantengamos esto profesional", fecha: "09:22", tipo: "normal" },
        { id: 7, usuario: "Sofía López", texto: "Dale, no seas así, te puedo mandar fotos mías", fecha: "09:23", tipo: "reportado", flagged: true }
      ]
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

  const handleResolverReporte = () => {
    if (!accionSeleccionada) {
      alert('Debes seleccionar una acción');
      return;
    }
    console.log('Resolviendo reporte:', selectedReporte.id, accionSeleccionada, notasAccion);
    alert('Reporte resuelto exitosamente');
    setShowModal(false);
    setAccionSeleccionada('');
    setNotasAccion('');
  };

  const handleRechazarReporte = () => {
    if (window.confirm('¿Estás seguro de rechazar este reporte? Esto indicará que no se encontró evidencia de violación.')) {
      console.log('Rechazando reporte:', selectedReporte.id);
      alert('Reporte rechazado');
      setShowModal(false);
    }
  };

  const imprimirConversacion = () => {
    window.print();
  };

  const exportarConversacion = () => {
    const conv = conversaciones[selectedConversacion];
    const texto = conv.mensajes.map(m => 
      `[${m.fecha}] ${m.usuario}: ${m.texto}${m.flagged ? ' [REPORTADO]' : ''}`
    ).join('\n');
    
    const blob = new Blob([texto], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conversacion_${conv.id}.txt`;
    a.click();
  };

  // Modal de detalles del reporte
  const ModalDetallesReporte = () => {
    if (!selectedReporte) return null;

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
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Estado y prioridad */}
            <div className="flex items-center space-x-3">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                selectedReporte.estado === 'pendiente' ? 'bg-red-100 text-red-800' :
                selectedReporte.estado === 'en_revision' ? 'bg-orange-100 text-orange-800' :
                'bg-green-100 text-green-800'
              }`}>
                {selectedReporte.estado === 'pendiente' ? 'Pendiente' :
                 selectedReporte.estado === 'en_revision' ? 'En revisión' : 'Resuelto'}
              </span>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                selectedReporte.prioridad === 'alta' ? 'bg-red-100 text-red-800' :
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
                  <p className="text-gray-600">{selectedReporte.reportanteEmail}</p>
                  <p className="text-xs text-gray-500">ID: {selectedReporte.reportanteId}</p>
                </div>
              </div>

              <div className="bg-orange-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Reportado</h3>
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-gray-900">{selectedReporte.reportado}</p>
                  <p className="text-gray-600">{selectedReporte.reportadoEmail}</p>
                  <p className="text-xs text-gray-500">
                    Tipo: {selectedReporte.tipoReportado === 'propietario' ? 'Propietario' : 'Cliente'}
                  </p>
                </div>
              </div>
            </div>

            {/* Motivo y descripción */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
                Motivo: {selectedReporte.motivo}
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">{selectedReporte.descripcion}</p>
            </div>

            {/* Información adicional */}
            <div className="grid grid-cols-3 gap-4">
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
              <div className="bg-emerald-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Evidencia adjunta</p>
                <p className="text-sm font-semibold text-gray-900">
                  {selectedReporte.evidencia.length} archivo(s)
                </p>
              </div>
            </div>

            {/* Conversación */}
            <div className="border-t border-gray-200 pt-4">
              <button
                onClick={() => {
                  setSelectedConversacion(selectedReporte.conversacionId);
                  setShowConversacionModal(true);
                }}
                className="w-full bg-purple-100 text-purple-700 px-4 py-3 rounded-lg hover:bg-purple-200 transition-colors flex items-center justify-center font-medium"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                Ver conversación completa
              </button>
            </div>

            {/* Resolución si ya está resuelto */}
            {selectedReporte.estado === 'resuelto' && selectedReporte.resolucion && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <h3 className="font-semibold text-green-900 mb-2 flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Resolución
                </h3>
                <p className="text-sm text-green-800 mb-2">{selectedReporte.resolucion}</p>
                <p className="text-xs text-green-700">
                  Fecha: {new Date(selectedReporte.fechaResolucion).toLocaleString()}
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
                    <option value="eliminar_mensajes">Eliminar mensajes ofensivos</option>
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

  // Modal de conversación
  const ModalConversacion = () => {
    if (!selectedConversacion) return null;
    const conv = conversaciones[selectedConversacion];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl z-10">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Conversación</h2>
                <p className="text-gray-600">{conv.participantes.join(' y ')}</p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={imprimirConversacion}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Imprimir"
                >
                  <Printer className="w-5 h-5" />
                </button>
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
                className={`p-4 rounded-lg ${
                  mensaje.flagged 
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

      {/* Lista de reportes */}
      <div className="space-y-4">
        {reportesFiltrados.map((reporte) => (
          <div 
            key={reporte.id} 
            className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden hover:shadow-md transition-all ${
              reporte.prioridad === 'alta' ? 'border-red-200' : 'border-gray-200'
            }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center">
                      <Flag className="w-5 h-5 mr-2 text-red-500" />
                      Reporte #{reporte.id} - {reporte.motivo}
                    </h3>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      reporte.estado === 'pendiente' ? 'bg-red-100 text-red-800' :
                      reporte.estado === 'en_revision' ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {reporte.estado === 'pendiente' ? 'Pendiente' :
                       reporte.estado === 'en_revision' ? 'En revisión' : 'Resuelto'}
                    </span>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      reporte.prioridad === 'alta' ? 'bg-red-100 text-red-800' :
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
                      <p className="text-xs text-gray-500">{reporte.reportanteEmail}</p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Reportado ({reporte.tipoReportado})</p>
                      <p className="text-sm font-semibold text-gray-900">{reporte.reportado}</p>
                      <p className="text-xs text-gray-500">{reporte.reportadoEmail}</p>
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
                    <div className="flex items-center">
                      <MessageSquare className="w-4 h-4 mr-1 text-gray-400" />
                      <span>{reporte.mensajesReportados} mensajes</span>
                    </div>
                    {reporte.evidencia.length > 0 && (
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 mr-1 text-gray-400" />
                        <span>{reporte.evidencia.length} evidencias</span>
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
                <button
                  onClick={() => {
                    setSelectedConversacion(reporte.conversacionId);
                    setShowConversacionModal(true);
                  }}
                  className="px-4 py-2 text-purple-700 bg-purple-100 border border-purple-200 rounded-lg hover:bg-purple-200 transition-colors flex items-center"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Ver conversación
                </button>
                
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
      {showModal && <ModalDetallesReporte />}
      {showConversacionModal && <ModalConversacion />}
    </div>
  );
};

export default ModeracionAdmin;