import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, 
  Search, 
  Phone, 
  Video, 
  MoreVertical,
  Send,
  Paperclip,
  Smile,
  Star,
  Archive,
  Trash2,
  User,
  Check,
  CheckCheck,
  Clock,
  Circle,
  ArrowLeft
} from 'lucide-react';

const Mensajes = ({ user }) => {
  const [chatSeleccionado, setChatSeleccionado] = useState(null);
  const [mensajeNuevo, setMensajeNuevo] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const mensajesRef = useRef(null);

  // Datos de conversaciones
  const [conversaciones, setConversaciones] = useState([
    {
      id: 1,
      cliente: {
        nombre: 'María González',
        avatar: 'MG',
        estado: 'online', // online, offline, ausente
        ultimaVez: 'Hace 5 min'
      },
      ultimoMensaje: '¡Perfecto! Nos vemos el sábado entonces',
      fecha: '15:30',
      noLeidos: 2,
      fechaCompleta: '2024-12-15T15:30:00',
      tipoEvento: 'Cumpleaños',
      mensajes: [
        {
          id: 1,
          texto: 'Hola! Quería confirmar algunos detalles para el cumpleaños de mi hija',
          enviado: false,
          fecha: '2024-12-15T14:20:00',
          estado: 'leido'
        },
        {
          id: 2,
          texto: '¡Hola María! Por supuesto, dime qué necesitas saber',
          enviado: true,
          fecha: '2024-12-15T14:22:00',
          estado: 'leido'
        },
        {
          id: 3,
          texto: '¿Podemos cambiar la decoración a tema de princesas? Y necesito saber si tienen sillas altas para niños',
          enviado: false,
          fecha: '2024-12-15T14:25:00',
          estado: 'leido'
        },
        {
          id: 4,
          texto: 'Claro que sí! Tenemos decoración de princesas disponible. Y sí, contamos con 20 sillas altas para niños. ¿Cuántas necesitarías?',
          enviado: true,
          fecha: '2024-12-15T14:27:00',
          estado: 'leido'
        },
        {
          id: 5,
          texto: 'Con unas 15 estaría perfecto. ¿El costo adicional de la decoración?',
          enviado: false,
          fecha: '2024-12-15T15:28:00',
          estado: 'leido'
        },
        {
          id: 6,
          texto: 'La decoración tiene un costo adicional de $300. Te incluye globos, manteles, centros de mesa y un backdrop para fotos',
          enviado: true,
          fecha: '2024-12-15T15:29:00',
          estado: 'entregado'
        },
        {
          id: 7,
          texto: '¡Perfecto! Nos vemos el sábado entonces',
          enviado: false,
          fecha: '2024-12-15T15:30:00',
          estado: 'leido'
        }
      ]
    },
    {
      id: 2,
      cliente: {
        nombre: 'Carlos Ruiz',
        avatar: 'CR',
        estado: 'offline',
        ultimaVez: 'Hace 2 horas'
      },
      ultimoMensaje: 'Necesito el presupuesto para 100 personas',
      fecha: '13:45',
      noLeidos: 0,
      fechaCompleta: '2024-12-15T13:45:00',
      tipoEvento: 'Empresarial',
      mensajes: [
        {
          id: 1,
          texto: 'Buenos días! Necesito cotizar un evento empresarial',
          enviado: false,
          fecha: '2024-12-15T13:30:00',
          estado: 'leido'
        },
        {
          id: 2,
          texto: '¡Buenos días Carlos! Con gusto te ayudo. ¿Para cuántas personas y qué fecha tienes en mente?',
          enviado: true,
          fecha: '2024-12-15T13:32:00',
          estado: 'leido'
        },
        {
          id: 3,
          texto: 'Necesito el presupuesto para 100 personas',
          enviado: false,
          fecha: '2024-12-15T13:45:00',
          estado: 'leido'
        }
      ]
    },
    {
      id: 3,
      cliente: {
        nombre: 'Ana Martín',
        avatar: 'AM',
        estado: 'ausente',
        ultimaVez: 'Hace 1 día'
      },
      ultimoMensaje: 'Gracias por todo, el evento fue perfecto',
      fecha: 'Ayer',
      noLeidos: 0,
      fechaCompleta: '2024-12-14T20:15:00',
      tipoEvento: 'Boda',
      mensajes: [
        {
          id: 1,
          texto: '¡Hola! Quería agradecerles por el hermoso evento de ayer',
          enviado: false,
          fecha: '2024-12-14T20:10:00',
          estado: 'leido'
        },
        {
          id: 2,
          texto: '¡Nos alegra mucho saber que todo salió perfecto! Fue un placer trabajar con ustedes',
          enviado: true,
          fecha: '2024-12-14T20:12:00',
          estado: 'leido'
        },
        {
          id: 3,
          texto: 'Gracias por todo, el evento fue perfecto',
          enviado: false,
          fecha: '2024-12-14T20:15:00',
          estado: 'leido'
        }
      ]
    },
    {
      id: 4,
      cliente: {
        nombre: 'Pedro López',
        avatar: 'PL',
        estado: 'online',
        ultimaVez: 'Ahora'
      },
      ultimoMensaje: '¿Tienen disponible el 25 de diciembre?',
      fecha: '12:30',
      noLeidos: 1,
      fechaCompleta: '2024-12-15T12:30:00',
      tipoEvento: 'Graduación',
      mensajes: [
        {
          id: 1,
          texto: '¿Tienen disponible el 25 de diciembre?',
          enviado: false,
          fecha: '2024-12-15T12:30:00',
          estado: 'entregado'
        }
      ]
    }
  ]);

  const conversacionesFiltradas = conversaciones.filter(conv =>
    conv.cliente.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    conv.ultimoMensaje.toLowerCase().includes(busqueda.toLowerCase())
  );

  const enviarMensaje = () => {
    if (!mensajeNuevo.trim() || !chatSeleccionado) return;

    const nuevoMensaje = {
      id: Date.now(),
      texto: mensajeNuevo,
      enviado: true,
      fecha: new Date().toISOString(),
      estado: 'enviado'
    };

    setConversaciones(conversaciones.map(conv => 
      conv.id === chatSeleccionado.id
        ? {
            ...conv,
            mensajes: [...conv.mensajes, nuevoMensaje],
            ultimoMensaje: mensajeNuevo,
            fecha: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
          }
        : conv
    ));

    setMensajeNuevo('');
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'enviado':
        return <Check className="w-4 h-4 text-gray-400" />;
      case 'entregado':
        return <CheckCheck className="w-4 h-4 text-gray-400" />;
      case 'leido':
        return <CheckCheck className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'online':
        return 'bg-green-500';
      case 'ausente':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-400';
    }
  };

  // Auto scroll al último mensaje
  useEffect(() => {
    if (mensajesRef.current) {
      mensajesRef.current.scrollTop = mensajesRef.current.scrollHeight;
    }
  }, [chatSeleccionado?.mensajes]);

  const ListaConversaciones = () => (
    <div className="w-full lg:w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Header de conversaciones */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Mensajes</h2>
          <button className="p-2 hover:bg-gray-100 rounded-lg">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
        
        {/* Buscador */}
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar conversaciones..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Lista de conversaciones */}
      <div className="flex-1 overflow-y-auto">
        {conversacionesFiltradas.map((conv) => (
          <div
            key={conv.id}
            onClick={() => setChatSeleccionado(conv)}
            className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
              chatSeleccionado?.id === conv.id ? 'bg-emerald-50 border-emerald-200' : ''
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-700">{conv.cliente.avatar}</span>
                </div>
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getEstadoColor(conv.cliente.estado)}`}></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-gray-900 truncate">{conv.cliente.nombre}</h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">{conv.fecha}</span>
                    {conv.noLeidos > 0 && (
                      <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-white">{conv.noLeidos}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm text-gray-600 truncate">{conv.ultimoMensaje}</p>
                  <span className="text-xs text-emerald-600 font-medium">{conv.tipoEvento}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ChatVacio = () => (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <MessageCircle className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Selecciona una conversación</h3>
        <p className="text-gray-600">Elige una conversación de la lista para comenzar a chatear</p>
      </div>
    </div>
  );

  const ChatActivo = () => {
    if (!chatSeleccionado) return <ChatVacio />;

    return (
      <div className="flex-1 flex flex-col bg-white">
        {/* Header del chat */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button 
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                onClick={() => setChatSeleccionado(null)}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <div className="relative">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-700">{chatSeleccionado.cliente.avatar}</span>
                </div>
                <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getEstadoColor(chatSeleccionado.cliente.estado)}`}></div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900">{chatSeleccionado.cliente.nombre}</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {chatSeleccionado.cliente.estado === 'online' ? 'En línea' : chatSeleccionado.cliente.ultimaVez}
                  </span>
                  <Circle className="w-1 h-1 bg-gray-400 rounded-full" />
                  <span className="text-sm text-emerald-600">{chatSeleccionado.tipoEvento}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                <Phone className="w-5 h-5" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                <Video className="w-5 h-5" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                <Star className="w-5 h-5" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mensajes */}
        <div ref={mensajesRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {chatSeleccionado.mensajes.map((mensaje) => (
            <div
              key={mensaje.id}
              className={`flex ${mensaje.enviado ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                mensaje.enviado 
                  ? 'bg-emerald-500 text-white rounded-br-sm' 
                  : 'bg-white text-gray-900 rounded-bl-sm shadow-sm'
              }`}>
                <p className="text-sm">{mensaje.texto}</p>
                <div className={`flex items-center justify-end space-x-1 mt-1 ${
                  mensaje.enviado ? 'text-emerald-100' : 'text-gray-400'
                }`}>
                  <span className="text-xs">
                    {new Date(mensaje.fecha).toLocaleTimeString('es-ES', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                  {mensaje.enviado && getEstadoIcon(mensaje.estado)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input de mensaje */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
              <Paperclip className="w-5 h-5" />
            </button>
            
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Escribe un mensaje..."
                value={mensajeNuevo}
                onChange={(e) => setMensajeNuevo(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && enviarMensaje()}
                className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-full focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
              <button className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full text-gray-600">
                <Smile className="w-4 h-4" />
              </button>
            </div>
            
            <button
              onClick={enviarMensaje}
              disabled={!mensajeNuevo.trim()}
              className="p-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-full text-white transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex bg-gray-100 rounded-xl overflow-hidden">
      {/* Vista móvil: mostrar lista o chat */}
      <div className="lg:hidden w-full">
        {chatSeleccionado ? <ChatActivo /> : <ListaConversaciones />}
      </div>
      
      {/* Vista desktop: mostrar ambos */}
      <div className="hidden lg:flex w-full">
        <ListaConversaciones />
        <ChatActivo />
      </div>
    </div>
  );
};

export default Mensajes;