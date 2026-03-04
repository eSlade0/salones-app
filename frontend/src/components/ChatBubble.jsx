import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, ChevronLeft, Sparkles, Check, CheckCheck, AlertTriangle } from 'lucide-react';
import { mensajesApi } from '../api/mensajesApi';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import ReportModal from './ReportModal';
import { useToast } from '../hooks/useToast';
import Toast from './Toast';

const ChatBubble = () => {
  const { user } = useAuth();
  const { toast, showToast, hideToast } = useToast();
  const { chatState, resetChatState } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [conversaciones, setConversaciones] = useState([]);
  const [chatSeleccionado, setChatSeleccionado] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [mensajeNuevo, setMensajeNuevo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [cargandoMensajes, setCargandoMensajes] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const mensajesRef = useRef(null);

  // Solo mostrar para clientes (no propietarios ni admin)
  if (!user || user.rol === 'propietario' || user.rol === 2 || user.rol === 1 || user.rol === 'admin') {
    return null;
  }

  // Cargar conversaciones al montar si hay usuario (para mostrar badge)
  useEffect(() => {
    if (user) {
      cargarConversaciones(true);
      // Recargar cada 30 segundos para actualizar badge
      const interval = setInterval(() => cargarConversaciones(true), 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Manejar apertura del chat desde el contexto
  useEffect(() => {
    if (chatState.shouldOpen) {
      setIsOpen(true);
      resetChatState();
      
      // Si hay un salonId específico, buscar o crear la conversación
      if (chatState.salonId) {
        handleOpenChatForSalon(chatState.salonId, chatState.initialMessage);
      }
    }
  }, [chatState.shouldOpen, chatState.salonId]);

  const handleOpenChatForSalon = async (salonId, initialMessage) => {
    try {
      setCargando(true);
      // Cargar conversaciones
      const convs = await mensajesApi.obtenerConversacionesCliente();
      setConversaciones(convs);
      
      // Buscar si ya existe una conversación con este salón
      const conversacionExistente = convs.find(conv => conv.salon_id == salonId);
      
      if (conversacionExistente) {
        // Si existe, abrir esa conversación
        setChatSeleccionado({
          id: conversacionExistente.id,
          salon_nombre: conversacionExistente.salon_nombre,
          propietario_nombre: `${conversacionExistente.propietario_nombre || ''} ${conversacionExistente.propietario_apellido || ''}`.trim()
        });
      } else if (initialMessage) {
        // Si no existe y hay mensaje inicial, iniciar nueva conversación
        await mensajesApi.iniciarConversacion(salonId, initialMessage);
        // Recargar conversaciones y abrir la nueva
        const nuevasConvs = await mensajesApi.obtenerConversacionesCliente();
        setConversaciones(nuevasConvs);
        const nuevaConv = nuevasConvs.find(conv => conv.salon_id == salonId);
        if (nuevaConv) {
          setChatSeleccionado({
            id: nuevaConv.id,
            salon_nombre: nuevaConv.salon_nombre,
            propietario_nombre: `${nuevaConv.propietario_nombre || ''} ${nuevaConv.propietario_apellido || ''}`.trim()
          });
        }
      } else if (chatState.salon) {
        // Si no existe pero tenemos datos del salón, abrir frame vacío
        setChatSeleccionado({
          id: 'new',
          salon_id: salonId,
          salon_nombre: chatState.salon.nombre,
          propietario_nombre: 'Propietario' // Nombre genérico hasta que se cree la conversación
        });
        setMensajes([]);
      }
    } catch (error) {
      console.error('Error al abrir chat para salón:', error);
    } finally {
      setCargando(false);
    }
  };

  // Cargar conversaciones cuando se abre el chat
  useEffect(() => {
    if (isOpen && !chatSeleccionado && !chatState.salonId) {
      cargarConversaciones();
    }
  }, [isOpen]);

  // Cargar mensajes cuando se selecciona una conversación
  useEffect(() => {
    if (chatSeleccionado) {
      cargarMensajes();
      
      // Marcar como leído si no es nuevo
      if (chatSeleccionado.id !== 'new') {
        mensajesApi.marcarComoLeido(chatSeleccionado.id)
          .then(() => cargarConversaciones()) // Actualizar contadores
          .catch(err => console.error('Error al marcar como leído:', err));
      }

      // Recargar mensajes cada 10 segundos
      const interval = setInterval(() => {
        cargarMensajes();
        // También marcar como leído en cada intervalo si el chat sigue abierto
        if (chatSeleccionado.id !== 'new') {
           mensajesApi.marcarComoLeido(chatSeleccionado.id).catch(console.error);
        }
      }, 10000);
      
      return () => clearInterval(interval);
    }
  }, [chatSeleccionado?.id]);

  // Auto-scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    if (mensajesRef.current) {
      mensajesRef.current.scrollTop = mensajesRef.current.scrollHeight;
    }
  }, [mensajes]);

  const cargarConversaciones = async (background = false) => {
    try {
      if (!background) setCargando(true);
      const data = await mensajesApi.obtenerConversacionesCliente();
      setConversaciones(data);
    } catch (error) {
      console.error('Error al cargar conversaciones:', error);
    } finally {
      if (!background) setCargando(false);
    }
  };

  const cargarMensajes = async () => {
    if (!chatSeleccionado || chatSeleccionado.id === 'new') return;
    
    try {
      setCargandoMensajes(true);
      const data = await mensajesApi.obtenerMensajes(chatSeleccionado.id);
      setMensajes(data);
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
    } finally {
      setCargandoMensajes(false);
    }
  };

  const enviarMensaje = async () => {
    if (!mensajeNuevo.trim() || !chatSeleccionado) return;

    try {
      setEnviando(true);
      if (chatSeleccionado.id === 'new') {
        // Es una nueva conversación
        await mensajesApi.iniciarConversacion(
            chatSeleccionado.salon_id,
            mensajeNuevo
        );
      } else {
        // Conversación existente
        await mensajesApi.enviarMensaje(
            chatSeleccionado.id,
            mensajeNuevo,
            'texto',
            null
        );
      }
      
      setMensajeNuevo('');
      
      // Recargar conversaciones para actualizar último mensaje y obtener ID real si era nuevo
      await cargarConversaciones(true);
      
      // Si era nuevo, necesitamos encontrar la conversación creada para actualizar el ID
      if (chatSeleccionado.id === 'new') {
          const convs = await mensajesApi.obtenerConversacionesCliente();
          const nuevaConv = convs.find(c => c.salon_id == chatSeleccionado.salon_id);
          if (nuevaConv) {
              setChatSeleccionado({
                  id: nuevaConv.id,
                  salon_nombre: nuevaConv.salon_nombre,
                  propietario_nombre: `${nuevaConv.propietario_nombre || ''} ${nuevaConv.propietario_apellido || ''}`.trim()
              });
              // Ahora sí cargar mensajes
              const msgs = await mensajesApi.obtenerMensajes(nuevaConv.id);
              setMensajes(msgs);
          }
      } else {
          // Recargar mensajes después de enviar
          await cargarMensajes();
      }
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      alert('Error al enviar el mensaje. Por favor, intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  const formatearFecha = (fecha) => {
    const fechaObj = new Date(fecha);
    const hoy = new Date();
    const ayer = new Date(hoy);
    ayer.setDate(ayer.getDate() - 1);

    if (fechaObj.toDateString() === hoy.toDateString()) {
      return fechaObj.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    } else if (fechaObj.toDateString() === ayer.toDateString()) {
      return 'Ayer';
    } else {
      return fechaObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    }
  };

  // Contar mensajes no leídos
  const mensajesNoLeidos = conversaciones.reduce((total, conv) => {
    return total + (parseInt(conv.no_leidos) || 0);
  }, 0);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-full p-4 shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 z-50 flex items-center justify-center group hover:scale-110"
        title="Abrir chat"
      >
        <MessageCircle className="w-6 h-6 group-hover:animate-pulse" />
        {mensajesNoLeidos > 0 && (
          <span className="absolute -top-2 -right-2 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs rounded-full w-7 h-7 flex items-center justify-center font-bold shadow-lg animate-bounce">
            {mensajesNoLeidos > 9 ? '9+' : mensajesNoLeidos}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-[360px] h-[520px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
      {/* Header con gradiente mejorado */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 text-white p-4 rounded-t-2xl shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 backdrop-blur-sm p-1.5 rounded-lg">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Mis Mensajes</h3>
              <p className="text-xs text-blue-100">Chat en vivo</p>
            </div>
            {mensajesNoLeidos > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold rounded-full px-3 py-1 shadow-lg">
                {mensajesNoLeidos}
              </span>
            )}
          </div>
          <button
            onClick={() => {
              setIsOpen(false);
              setChatSeleccionado(null);
              setMensajes([]);
            }}
            className="text-white hover:bg-white/20 rounded-lg p-2 transition-all duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex-1 flex flex-col min-h-0 bg-gradient-to-b from-gray-50 to-white">
        {!chatSeleccionado ? (
          // Lista de conversaciones mejorada
          <div className="flex-1 overflow-y-auto">
            {cargando ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent"></div>
                  <p className="text-sm text-gray-500">Cargando conversaciones...</p>
                </div>
              </div>
            ) : conversaciones.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 p-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-full mb-4">
                  <MessageCircle className="w-16 h-16 text-blue-300" />
                </div>
                <h4 className="font-semibold text-gray-700 mb-2">Sin conversaciones</h4>
                <p className="text-sm text-gray-400 text-center">Envía un mensaje desde un salón para comenzar a chatear</p>
              </div>
            ) : (
              <div className="p-2 space-y-1.5">
                {conversaciones.map((conv) => {
                  const nombreSalon = conv.salon_nombre || 'Salón';
                  const ultimoMensaje = conv.ultimo_mensaje || 'Sin mensajes';
                  const noLeidos = parseInt(conv.no_leidos) || 0;
                  
                  return (
                    <button
                      key={conv.id}
                      onClick={() => {
                        setChatSeleccionado({
                          id: conv.id,
                          salon_nombre: nombreSalon,
                          propietario_nombre: `${conv.propietario_nombre || ''} ${conv.propietario_apellido || ''}`.trim()
                        });
                      }}
                      className="w-full p-3 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 rounded-lg transition-all duration-200 text-left border border-transparent hover:border-blue-100 hover:shadow-md group"
                    >
                      <div className="flex items-start space-x-2.5">
                        <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-110 transition-transform duration-200">
                          <span className="text-white font-bold text-base">
                            {nombreSalon.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <h4 className="font-semibold text-sm text-gray-900 truncate group-hover:text-blue-700 transition-colors">
                              {nombreSalon}
                            </h4>
                            {conv.fecha_ultimo_mensaje && (
                              <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                                {formatearFecha(conv.fecha_ultimo_mensaje)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 truncate mb-1">{ultimoMensaje}</p>
                          {noLeidos > 0 && (
                            <span className="bg-green-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
                              {noLeidos}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          // Vista de chat individual mejorada
          <div className="flex-1 flex flex-col min-h-0">
            {/* Header del chat individual */}
            <div className="p-3 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50 flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setChatSeleccionado(null);
                    setMensajes([]);
                  }}
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-100 p-1.5 rounded-lg transition-all duration-200"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                  <span className="text-white font-bold text-xs">
                    {chatSeleccionado.salon_nombre.substring(0, 2).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-gray-900">{chatSeleccionado.salon_nombre}</h4>
                  <p className="text-xs text-gray-500">{chatSeleccionado.propietario_nombre}</p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(true)}
                className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                title="Reportar usuario"
              >
                <AlertTriangle className="w-4 h-4" />
              </button>
            </div>

            {/* Mensajes con diseño mejorado */}
            <div ref={mensajesRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-gradient-to-b from-white to-gray-50">
              {cargandoMensajes ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
                </div>
              ) : mensajes.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-full mb-3">
                    <MessageCircle className="w-10 h-10 text-blue-300" />
                  </div>
                  <p className="text-sm text-center">Inicia la conversación enviando un mensaje</p>
                </div>
              ) : (
                mensajes.map((msg) => {
                  const esCliente = msg.remitente_id === user?.id;
                  const mensajeTexto = msg.mensaje || msg.contenido || '';
                  
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${esCliente ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-200`}
                    >
                      <div
                        className={`max-w-[85%] rounded-xl px-3 py-2 shadow-md ${
                          esCliente
                            ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm'
                            : 'bg-white text-gray-900 border border-gray-100 rounded-bl-sm'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{mensajeTexto}</p>
                        <div className={`text-xs mt-1 flex items-center justify-end gap-1 ${
                          esCliente ? 'text-blue-100' : 'text-gray-400'
                        }`}>
                          <span>{formatearFecha(msg.created_at)}</span>
                          {esCliente && (
                            msg.leido ? (
                              <CheckCheck className="w-3 h-3 text-blue-200" />
                            ) : (
                              <Check className="w-3 h-3 text-blue-200/70" />
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input de mensaje mejorado */}
            <div className="p-3 border-t border-gray-200 bg-white">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={mensajeNuevo}
                  onChange={(e) => setMensajeNuevo(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      enviarMensaje();
                    }
                  }}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 focus:bg-white text-sm"
                  disabled={enviando}
                />
                <button
                  onClick={enviarMensaje}
                  disabled={!mensajeNuevo.trim() || enviando}
                  className="bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white px-3 py-2 rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50 hover:scale-105 disabled:hover:scale-100"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>


      {chatSeleccionado && (
        <ReportModal
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          conversacionId={chatSeleccionado.id}
          reportadoId={chatSeleccionado.propietario_id} // Necesitamos asegurar que este dato esté disponible
          mensajes={mensajes} // Pasar mensajes para selección
          tipoUsuario="propietario"
          onSuccess={(msg) => showToast(msg, 'success')}
        />
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
};

export default ChatBubble;
