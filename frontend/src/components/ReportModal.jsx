import React, { useState } from 'react';
import { X, AlertTriangle, Send, MessageSquare, CheckCircle } from 'lucide-react';
import { reportesApi } from '../api/reportesApi';
import { useToast } from '../hooks/useToast';

const ReportModal = ({ isOpen, onClose, conversacionId, resenaId, reportadoId, tipoUsuario, mensajes = [], tipoReporteGlobal = 'mensaje', onSuccess }) => {
  const [motivo, setMotivo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipoReporte, setTipoReporte] = useState(tipoReporteGlobal === 'resena' ? 'resena' : 'conversacion'); // 'conversacion' | 'mensajes' | 'resena'
  const [mensajesSeleccionados, setMensajesSeleccionados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const { showToast } = useToast();

  if (!isOpen) return null;

  const toggleMensaje = (mensajeId) => {
    setMensajesSeleccionados(prev => 
      prev.includes(mensajeId)
        ? prev.filter(id => id !== mensajeId)
        : [...prev, mensajeId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!motivo || !descripcion) {
      showToast('Por favor completa todos los campos', 'error');
      return;
    }

    if (tipoReporte === 'mensajes' && mensajesSeleccionados.length === 0) {
      showToast('Por favor selecciona al menos un mensaje', 'error');
      return;
    }

    try {
      setCargando(true);
      
      let descripcionFinal = descripcion;
      
      // Si se seleccionaron mensajes, agregarlos a la descripción
      if (tipoReporte === 'mensajes' && mensajes.length > 0) {
        const mensajesReportados = mensajes.filter(m => mensajesSeleccionados.includes(m.id));
        const detallesMensajes = mensajesReportados.map(m => 
          `[${new Date(m.fecha || m.created_at).toLocaleString()}] ${m.remitente_nombre || 'Usuario'}: ${m.texto || m.mensaje}`
        ).join('\n');
        
        descripcionFinal = `${descripcion}\n\n--- MENSAJES REPORTADOS ---\n${detallesMensajes}`;
      } else if (tipoReporte === 'resena') {
        descripcionFinal = `${descripcion}\n\n--- REPORTE DE RESEÑA ---`;
      } else {
         descripcionFinal = `${descripcion}\n\n--- REPORTE DE CONVERSACIÓN COMPLETA ---`;
      }

      const motivoAdicional = tipoReporte === 'mensajes' 
        ? ' (Mensajes específicos)' 
        : tipoReporte === 'resena' 
          ? ' (Reseña)' 
          : ' (Conversación completa)';

      await reportesApi.crearReporte({
        conversacion_id: conversacionId || null,
        resena_id: resenaId || null,
        reportado_id: reportadoId,
        motivo: `${motivo}${motivoAdicional}`,
        descripcion: descripcionFinal,
        prioridad: 'media',
        mensajes_reportados: (tipoReporte === 'mensajes' && mensajesSeleccionados.length > 0) ? mensajesSeleccionados : null,
        tipo_reporte: tipoReporteGlobal
      });
      
      if (onSuccess) {
        onSuccess('¡Reporte enviado correctamente! Nuestro equipo lo revisará a la brevedad.');
      } else {
        showToast('¡Reporte enviado correctamente! Nuestro equipo lo revisará a la brevedad.', 'success');
      }
      onClose();
      setMotivo('');
      setDescripcion('');
      setMensajesSeleccionados([]);
      setTipoReporte(tipoReporteGlobal === 'resena' ? 'resena' : 'conversacion');
    } catch (error) {
      console.error('Error al enviar reporte:', error);
      showToast(error.message || 'Error al enviar el reporte', 'error');
    } finally {
      setCargando(false);
    }
  };

  const motivos = [
    'Spam o mensajes no deseados',
    'Lenguaje ofensivo o inapropiado',
    'Acoso o intimidación',
    'Información falsa o engañosa',
    'Estafa o fraude',
    'Otro'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center flex-shrink-0">
          <h3 className="text-xl font-bold text-gray-900 flex items-center">
            <AlertTriangle className="w-6 h-6 text-red-500 mr-2" />
            Reportar Usuario
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-4 flex-1">
            <form id="report-form" onSubmit={handleSubmit} className="space-y-4">
            
            {/* Selector de Tipo de Reporte */}
            {tipoReporteGlobal === 'mensaje' && mensajes && mensajes.length > 0 && (
              <div className="flex bg-gray-100 p-1 rounded-lg mb-4">
                <button
                  type="button"
                  onClick={() => setTipoReporte('conversacion')}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                    tipoReporte === 'conversacion' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Conversación completa
                </button>
                <button
                  type="button"
                  onClick={() => setTipoReporte('mensajes')}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                    tipoReporte === 'mensajes' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Mensajes específicos
                </button>
              </div>
            )}

            {/* Lista de selección de mensajes */}
            {tipoReporte === 'mensajes' && mensajes && mensajes.length > 0 && (
              <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto bg-gray-50 mb-4">
                <p className="text-xs text-gray-500 mb-2 font-medium uppercase">Selecciona los mensajes:</p>
                <div className="space-y-2">
                  {mensajes.slice().reverse().slice(0, 20).map(msg => ( // Mostrar últimos 20
                    <div 
                      key={msg.id} 
                      onClick={() => toggleMensaje(msg.id)}
                      className={`p-2 rounded-lg border cursor-pointer transition-all flex items-start space-x-2 ${
                        mensajesSeleccionados.includes(msg.id)
                          ? 'bg-red-50 border-red-200'
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded border flex items-center justify-center mt-0.5 ${
                         mensajesSeleccionados.includes(msg.id) ? 'bg-red-500 border-red-500' : 'border-gray-300'
                      }`}>
                        {mensajesSeleccionados.includes(msg.id) && <CheckCircle className="w-3 h-3 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-700">
                          {msg.remitente_nombre || (msg.enviado ? 'Yo' : 'Usuario')} 
                          <span className="font-normal text-gray-400 ml-1">
                             {new Date(msg.fecha || msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600 truncate">{msg.texto || msg.mensaje}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                Motivo del reporte
                </label>
                <select
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
                required
                >
                <option value="">Selecciona un motivo</option>
                {motivos.map((m) => (
                    <option key={m} value={m}>{m}</option>
                ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción detallada
                </label>
                <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe la situación con el mayor detalle posible..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all resize-none h-32"
                required
                />
            </div>

            <div className="bg-red-50 p-4 rounded-lg text-sm text-red-800">
                <p>
                Este reporte será revisado por nuestro equipo de moderación. 
                Si es necesario, tomaremos medidas contra el usuario reportado.
                </p>
            </div>
            </form>
        </div>

        <div className="p-6 border-t border-gray-100 flex justify-end space-x-3 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-medium"
              disabled={cargando}
            >
              Cancelar
            </button>
            <button
              form="report-form"
              type="submit"
              disabled={cargando}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center shadow-lg hover:shadow-red-500/30 disabled:opacity-70"
            >
              {cargando ? 'Enviando...' : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Enviar Reporte
                </>
              )}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
