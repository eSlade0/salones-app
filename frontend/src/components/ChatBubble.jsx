import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { mensajesApi } from '../api/mensajesApi';
import { useAuth } from '../contexts/AuthContext';

const ChatBubble = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [conversaciones, setConversaciones] = useState([]);
  const [chatSeleccionado, setChatSeleccionado] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [mensajeNuevo, setMensajeNuevo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [cargandoMensajes, setCargandoMensajes] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const mensajesRef = useRef(null);

  // Solo mostrar para clientes (no propietarios ni admin)
  // Los roles pueden venir como string 'propietario' o número 2 (propietario), 1 (admin)
  if (!user || user.rol === 'propietario' || user.rol === 2 || user.rol === 1 || user.rol === 'admin') {
    return null;
  }

  // Cargar conversaciones cuando se abre el chat
  useEffect(() => {
    if (isOpen && !chatSeleccionado) {
      cargarConversaciones();
    }
  }, [isOpen]);

  // Cargar mensajes cuando se selecciona una conversación
  useEffect(() => {
    if (chatSeleccionado) {
      cargarMensajes();
      // Recargar mensajes cada 10 segundos
      const interval = setInterval(cargarMensajes, 10000);
      return () => clearInterval(interval);
    }
  }, [chatSeleccionado?.id]);

  // Auto-scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    if (mensajesRef.current) {
      mensajesRef.current.scrollTop = mensajesRef.current.scrollHeight;
    }
  }, [mensajes]);

  const cargarConversaciones = async () => {
    try {
      setCargando(true);
      const data = await mensajesApi.obtenerConversacionesCliente();
      setConversaciones(data);
    } catch (error) {
      console.error('Error al cargar conversaciones:', error);
    } finally {
      setCargando(false);
    }
  };

  const cargarMensajes = async () => {
    if (!chatSeleccionado) return;
    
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
      await mensajesApi.enviarMensaje(
        chatSeleccionado.id,
        mensajeNuevo,
        'texto',
        null
      );
      
      setMensajeNuevo('');
      // Recargar mensajes después de enviar
      await cargarMensajes();
      // Recargar conversaciones para actualizar último mensaje
      await cargarConversaciones();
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
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-200 z-50 flex items-center justify-center"
        title="Abrir chat"
      >
        <MessageCircle className="w-6 h-6" />
        {mensajesNoLeidos > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
            {mensajesNoLeidos > 9 ? '9+' : mensajesNoLeidos}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col z-50 border border-gray-200">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <MessageCircle className="w-5 h-5" />
          <h3 className="font-semibold">Mis Mensajes</h3>
          {mensajesNoLeidos > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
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
          className="text-white hover:text-gray-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Contenido */}
      <div className="flex-1 flex flex-col min-h-0">
        {!chatSeleccionado ? (
          // Lista de conversaciones
          <div className="flex-1 overflow-y-auto">
            {cargando ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : conversaciones.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
                <MessageCircle className="w-12 h-12 mb-4 text-gray-300" />
                <p className="text-center">No tienes conversaciones</p>
                <p className="text-sm text-gray-400 mt-2">Envía un mensaje desde un salón para comenzar</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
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
                      className="w-full p-4 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-blue-600 font-bold text-sm">
                            {nombreSalon.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-gray-900 truncate">{nombreSalon}</h4>
                            {conv.fecha_ultimo_mensaje && (
                              <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                                {formatearFecha(conv.fecha_ultimo_mensaje)}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 truncate">{ultimoMensaje}</p>
                          {noLeidos > 0 && (
                            <span className="inline-block mt-1 bg-blue-600 text-white text-xs rounded-full px-2 py-1">
                              {noLeidos} nuevo{noLeidos > 1 ? 's' : ''}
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
          // Vista de chat individual
          <div className="flex-1 flex flex-col min-h-0">
            {/* Header del chat */}
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setChatSeleccionado(null);
                    setMensajes([]);
                  }}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
                <div>
                  <h4 className="font-semibold text-gray-900">{chatSeleccionado.salon_nombre}</h4>
                  <p className="text-xs text-gray-500">{chatSeleccionado.propietario_nombre}</p>
                </div>
              </div>
            </div>

            {/* Mensajes */}
            <div ref={mensajesRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {cargandoMensajes ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : mensajes.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-gray-500">
                  <p>No hay mensajes aún</p>
                </div>
              ) : (
                mensajes.map((msg) => {
                  const esCliente = msg.remitente_id === user?.id;
                  // El backend devuelve el campo como 'mensaje' (que viene de 'contenido as mensaje' en la query)
                  const mensajeTexto = msg.mensaje || msg.contenido || '';
                  
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${esCliente ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 ${
                          esCliente
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-gray-900'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{mensajeTexto}</p>
                        <p className={`text-xs mt-1 ${
                          esCliente ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {formatearFecha(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input de mensaje */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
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
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={enviando}
                />
                <button
                  onClick={enviarMensaje}
                  disabled={!mensajeNuevo.trim() || enviando}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;

