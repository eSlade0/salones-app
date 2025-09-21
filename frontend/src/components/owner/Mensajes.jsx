import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, 
  Search, 
  MoreVertical,
  Send,
  Image,
  Smile,
  Star,
  Archive,
  Trash2,
  User,
  Check,
  CheckCheck,
  Clock,
  Circle,
  ArrowLeft,
  Pin,
  StarOff,
  X,
  Download,
  AlertCircle,
  Volume2,
  VolumeX,
  Filter,
  Calendar,
  DollarSign,
  Users,
  MapPin,
  Phone,
  Mail,
  FileText,
  Paperclip,
  Mic,
  MicOff,
  Edit3,
  Reply,
  Copy,
  Forward,
  Plus,
  Settings,
  Bell,
  BellOff,
  ChevronDown,
  Info,
  Zap,
  Tag
} from 'lucide-react';

const Mensajes = ({ user }) => {
  const [chatSeleccionado, setChatSeleccionado] = useState(null);
  const [mensajeNuevo, setMensajeNuevo] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('todos'); // todos, sin-leer, destacados
  const [menuAbierto, setMenuAbierto] = useState(null);
  const [modalImagen, setModalImagen] = useState(null);
  const [modalInfo, setModalInfo] = useState(false);
  const [notificaciones, setNotificaciones] = useState(true);
  const [escribiendo, setEscribiendo] = useState(false);
  const [mensajeSeleccionado, setMensajeSeleccionado] = useState(null);
  const [modoSeleccion, setModoSeleccion] = useState(false);
  const [mensajesSeleccionados, setMensajesSeleccionados] = useState([]);
  const [responderA, setResponderA] = useState(null);
  const mensajesRef = useRef(null);
  const inputFileRef = useRef(null);

  // Datos más completos de conversaciones
  const [conversaciones, setConversaciones] = useState([
    {
      id: 1,
      cliente: {
        nombre: 'María González',
        avatar: 'MG',
        estado: 'online',
        ultimaVez: 'Hace 5 min',
        telefono: '+54 383 456-1234',
        email: 'maria@email.com',
        direccion: 'Av. Belgrano 1234, Catamarca'
      },
      ultimoMensaje: '¡Perfecto! Nos vemos el sábado entonces',
      fecha: '15:30',
      noLeidos: 2,
      fechaCompleta: '2024-12-15T15:30:00',
      tipoEvento: 'Cumpleaños',
      fechaEvento: '2024-12-21',
      invitados: 80,
      presupuesto: 2500,
      destacado: false,
      archivado: false,
      silenciado: false,
      etiquetas: ['urgente', 'nuevo-cliente'],
      notas: 'Cliente muy detallista, le gusta todo perfecto',
      mensajes: [
        {
          id: 1,
          texto: 'Hola! Quería confirmar algunos detalles para el cumpleaños de mi hija',
          enviado: false,
          fecha: '2024-12-15T14:20:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 2,
          texto: '¡Hola María! Por supuesto, dime qué necesitas saber 😊',
          enviado: true,
          fecha: '2024-12-15T14:22:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: '❤️',
          respondiendo: null
        },
        {
          id: 3,
          texto: '¿Podemos cambiar la decoración a tema de princesas? Y necesito saber si tienen sillas altas para niños',
          enviado: false,
          fecha: '2024-12-15T14:25:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 4,
          imagen: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&h=300&fit=crop',
          texto: 'Claro que sí! Aquí tienes algunas opciones de decoración de princesas disponibles',
          enviado: true,
          fecha: '2024-12-15T14:27:00',
          estado: 'leido',
          tipo: 'imagen',
          reaccion: null,
          respondiendo: 3
        },
        {
          id: 5,
          texto: '¡Me encanta la segunda opción! ¿El costo adicional?',
          enviado: false,
          fecha: '2024-12-15T15:28:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 6,
          texto: 'La decoración tiene un costo adicional de $300. Incluye:\n• Globos temáticos\n• Manteles y servilletas\n• Centros de mesa\n• Backdrop para fotos\n• Vajilla de princesas',
          enviado: true,
          fecha: '2024-12-15T15:29:00',
          estado: 'entregado',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 7,
          texto: '¡Perfecto! Nos vemos el sábado entonces',
          enviado: false,
          fecha: '2024-12-15T15:30:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: '👍',
          respondiendo: null
        }
      ]
    },
    {
      id: 2,
      cliente: {
        nombre: 'Carlos Ruiz - Empresa TechCorp',
        avatar: 'CR',
        estado: 'offline',
        ultimaVez: 'Hace 2 horas',
        telefono: '+54 383 456-5678',
        email: 'carlos@techcorp.com',
        direccion: 'Zona Industrial, Catamarca'
      },
      ultimoMensaje: 'Necesito el presupuesto para 100 personas',
      fecha: '13:45',
      noLeidos: 0,
      fechaCompleta: '2024-12-15T13:45:00',
      tipoEvento: 'Empresarial',
      fechaEvento: '2024-12-28',
      invitados: 100,
      presupuesto: 5000,
      destacado: true,
      archivado: false,
      silenciado: false,
      etiquetas: ['empresarial', 'alto-valor'],
      notas: 'Cliente corporativo, requiere facturación',
      mensajes: [
        {
          id: 1,
          texto: 'Buenos días! Necesito cotizar un evento empresarial para fin de año',
          enviado: false,
          fecha: '2024-12-15T13:30:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 2,
          texto: '¡Buenos días Carlos! Con gusto te ayudo. ¿Para cuántas personas y qué fecha tienes en mente?',
          enviado: true,
          fecha: '2024-12-15T13:32:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 3,
          texto: 'Necesito el presupuesto para 100 personas, fecha tentativa 28 de diciembre. Incluyen cena y entretenimiento',
          enviado: false,
          fecha: '2024-12-15T13:45:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        }
      ]
    },
    {
      id: 3,
      cliente: {
        nombre: 'Ana Martín',
        avatar: 'AM',
        estado: 'ausente',
        ultimaVez: 'Hace 1 día',
        telefono: '+54 383 456-9012',
        email: 'ana@email.com',
        direccion: 'Barrio Norte, Catamarca'
      },
      ultimoMensaje: 'Muchas gracias por todo! 📸',
      fecha: 'Ayer',
      noLeidos: 0,
      fechaCompleta: '2024-12-14T20:15:00',
      tipoEvento: 'Boda',
      fechaEvento: '2024-12-14',
      invitados: 120,
      presupuesto: 8500,
      destacado: false,
      archivado: false,
      silenciado: true,
      etiquetas: ['completado', 'satisfecho'],
      notas: 'Evento exitoso, cliente muy contento',
      mensajes: [
        {
          id: 1,
          texto: '¡Hola! Quería agradecerles por el hermoso evento de ayer',
          enviado: false,
          fecha: '2024-12-14T20:10:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 2,
          texto: '¡Nos alegra mucho saber que todo salió perfecto! Fue un placer trabajar con ustedes ✨',
          enviado: true,
          fecha: '2024-12-14T20:12:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: '🥰',
          respondiendo: null
        },
        {
          id: 3,
          imagen: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=300&fit=crop',
          texto: 'Les comparto algunas fotos del evento. ¡Todo quedó increíble!',
          enviado: false,
          fecha: '2024-12-14T20:15:00',
          estado: 'leido',
          tipo: 'imagen',
          reaccion: '😍',
          respondiendo: null
        },
        {
          id: 4,
          texto: 'Muchas gracias por todo! 📸',
          enviado: false,
          fecha: '2024-12-14T20:16:00',
          estado: 'leido',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        }
      ]
    },
    {
      id: 4,
      cliente: {
        nombre: 'Pedro López',
        avatar: 'PL',
        estado: 'online',
        ultimaVez: 'Ahora',
        telefono: '+54 383 456-3456',
        email: 'pedro@email.com',
        direccion: 'Centro, Catamarca'
      },
      ultimoMensaje: '¿Tienen disponible el 25 de diciembre?',
      fecha: '12:30',
      noLeidos: 3,
      fechaCompleta: '2024-12-15T12:30:00',
      tipoEvento: 'Graduación',
      fechaEvento: '2024-12-25',
      invitados: 60,
      presupuesto: 3200,
      destacado: false,
      archivado: false,
      silenciado: false,
      etiquetas: ['nuevo-cliente', 'consulta'],
      notas: 'Interesado en paquete básico',
      mensajes: [
        {
          id: 1,
          texto: 'Hola! Me recomendaron su salón para una graduación',
          enviado: false,
          fecha: '2024-12-15T12:25:00',
          estado: 'entregado',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 2,
          texto: '¿Tienen disponible el 25 de diciembre?',
          enviado: false,
          fecha: '2024-12-15T12:30:00',
          estado: 'entregado',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        },
        {
          id: 3,
          texto: 'Me interesa saber precios y qué incluye el servicio básico',
          enviado: false,
          fecha: '2024-12-15T12:32:00',
          estado: 'entregado',
          tipo: 'texto',
          reaccion: null,
          respondiendo: null
        }
      ]
    }
  ]);

  // Funciones de utilidad
  const conversacionesFiltradas = conversaciones
    .filter(conv => !conv.archivado)
    .filter(conv => {
      if (filtroActivo === 'sin-leer') return conv.noLeidos > 0;
      if (filtroActivo === 'destacados') return conv.destacado;
      return true;
    })
    .filter(conv =>
      conv.cliente.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      conv.ultimoMensaje.toLowerCase().includes(busqueda.toLowerCase()) ||
      conv.tipoEvento.toLowerCase().includes(busqueda.toLowerCase())
    )
    .sort((a, b) => {
      if (a.destacado && !b.destacado) return -1;
      if (!a.destacado && b.destacado) return 1;
      return new Date(b.fechaCompleta) - new Date(a.fechaCompleta);
    });

  const enviarMensaje = () => {
    if (!mensajeNuevo.trim() || !chatSeleccionado) return;

    const nuevoMensaje = {
      id: Date.now(),
      texto: mensajeNuevo,
      enviado: true,
      fecha: new Date().toISOString(),
      estado: 'enviado',
      tipo: 'texto',
      reaccion: null,
      respondiendo: responderA?.id || null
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
    setResponderA(null);
    
    // Simular escritura
    setEscribiendo(true);
    setTimeout(() => setEscribiendo(false), 2000);
  };

  const enviarImagen = (event) => {
    const file = event.target.files[0];
    if (!file || !chatSeleccionado) return;

    const imageUrl = URL.createObjectURL(file);
    
    const nuevoMensaje = {
      id: Date.now(),
      imagen: imageUrl,
      texto: `📎 ${file.name}`,
      enviado: true,
      fecha: new Date().toISOString(),
      estado: 'enviado',
      tipo: 'imagen',
      reaccion: null,
      respondiendo: responderA?.id || null
    };

    setConversaciones(conversaciones.map(conv => 
      conv.id === chatSeleccionado.id
        ? {
            ...conv,
            mensajes: [...conv.mensajes, nuevoMensaje],
            ultimoMensaje: '📸 Imagen',
            fecha: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
          }
        : conv
    ));
    
    setResponderA(null);
  };

  const toggleDestacar = (conversacionId) => {
    setConversaciones(conversaciones.map(conv =>
      conv.id === conversacionId ? { ...conv, destacado: !conv.destacado } : conv
    ));
    setMenuAbierto(null);
  };

  const toggleSilenciar = (conversacionId) => {
    setConversaciones(conversaciones.map(conv =>
      conv.id === conversacionId ? { ...conv, silenciado: !conv.silenciado } : conv
    ));
    setMenuAbierto(null);
  };

  const marcarComoLeido = (conversacionId) => {
    setConversaciones(conversaciones.map(conv =>
      conv.id === conversacionId ? { ...conv, noLeidos: 0 } : conv
    ));
  };

  const archivarConversacion = (conversacionId) => {
    setConversaciones(conversaciones.map(conv =>
      conv.id === conversacionId ? { ...conv, archivado: true } : conv
    ));
    setMenuAbierto(null);
    if (chatSeleccionado?.id === conversacionId) {
      setChatSeleccionado(null);
    }
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'enviado': return <Check className="w-4 h-4 text-gray-400" />;
      case 'entregado': return <CheckCheck className="w-4 h-4 text-gray-400" />;
      case 'leido': return <CheckCheck className="w-4 h-4 text-blue-500" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'online': return 'bg-green-500';
      case 'ausente': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  };

  const getEtiquetaColor = (etiqueta) => {
    const colores = {
      'urgente': 'bg-red-100 text-red-800',
      'nuevo-cliente': 'bg-blue-100 text-blue-800',
      'empresarial': 'bg-purple-100 text-purple-800',
      'alto-valor': 'bg-yellow-100 text-yellow-800',
      'completado': 'bg-green-100 text-green-800',
      'satisfecho': 'bg-emerald-100 text-emerald-800',
      'consulta': 'bg-gray-100 text-gray-800'
    };
    return colores[etiqueta] || 'bg-gray-100 text-gray-800';
  };

  // Auto scroll y efectos
  useEffect(() => {
    if (mensajesRef.current) {
      mensajesRef.current.scrollTop = mensajesRef.current.scrollHeight;
    }
  }, [chatSeleccionado?.mensajes]);

  useEffect(() => {
    if (chatSeleccionado) {
      marcarComoLeido(chatSeleccionado.id);
    }
  }, [chatSeleccionado]);

  // Componentes del UI

  const HeaderConversaciones = () => (
    <div className="p-4 border-b border-gray-200 bg-white">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h2 className="text-xl font-bold text-gray-900">Mensajes</h2>
          <div className="flex items-center space-x-1">
            {conversacionesFiltradas.filter(c => c.noLeidos > 0).length > 0 && (
              <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                {conversacionesFiltradas.filter(c => c.noLeidos > 0).length}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setNotificaciones(!notificaciones)}
            className={`p-2 rounded-lg transition-colors ${
              notificaciones ? 'text-emerald-600 bg-emerald-50' : 'text-gray-400 hover:bg-gray-100'
            }`}
            title={notificaciones ? 'Desactivar notificaciones' : 'Activar notificaciones'}
          >
            {notificaciones ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600" title="Configuración">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Buscador mejorado */}
      <div className="relative mb-4">
        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
        <input
          type="text"
          placeholder="Buscar conversaciones, clientes o eventos..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
        />
        {busqueda && (
          <button
            onClick={() => setBusqueda('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex space-x-2">
        {[
          { id: 'todos', label: 'Todos', count: conversaciones.filter(c => !c.archivado).length },
          { id: 'sin-leer', label: 'Sin leer', count: conversaciones.filter(c => c.noLeidos > 0).length },
          { id: 'destacados', label: 'Destacados', count: conversaciones.filter(c => c.destacado).length }
        ].map(filtro => (
          <button
            key={filtro.id}
            onClick={() => setFiltroActivo(filtro.id)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              filtroActivo === filtro.id
                ? 'bg-emerald-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filtro.label} {filtro.count > 0 && (
              <span className={`ml-1 text-xs ${
                filtroActivo === filtro.id ? 'text-emerald-100' : 'text-gray-500'
              }`}>
                ({filtro.count})
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  const ConversacionItem = ({ conv }) => (
    <div
      className={`relative p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-all ${
        chatSeleccionado?.id === conv.id ? 'bg-emerald-50 border-emerald-200' : ''
      } ${conv.destacado ? 'bg-gradient-to-r from-yellow-50 to-transparent' : ''}`}
      onClick={() => setChatSeleccionado(conv)}
    >
      <div className="flex items-start space-x-3">
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-full flex items-center justify-center shadow-sm">
            <span className="text-sm font-bold text-white">{conv.cliente.avatar}</span>
          </div>
          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getEstadoColor(conv.cliente.estado)}`}></div>
          {conv.destacado && (
            <div className="absolute -top-1 -right-1 text-yellow-500">
              <Star className="w-4 h-4 fill-current" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 truncate">{conv.cliente.nombre}</h3>
              {conv.silenciado && <VolumeX className="w-4 h-4 text-gray-400" />}
            </div>
            <div className="flex items-center space-x-2 flex-shrink-0">
              <span className="text-xs text-gray-500">{conv.fecha}</span>
              {conv.noLeidos > 0 && (
                <div className="bg-emerald-500 text-white text-xs px-2 py-1 rounded-full font-bold min-w-[20px] text-center">
                  {conv.noLeidos}
                </div>
              )}
            </div>
          </div>
          
          {/* Etiquetas */}
          <div className="flex flex-wrap gap-1 mb-2">
            {conv.etiquetas.slice(0, 2).map(etiqueta => (
              <span key={etiqueta} className={`px-2 py-1 rounded-full text-xs font-medium ${getEtiquetaColor(etiqueta)}`}>
                {etiqueta}
              </span>
            ))}
          </div>
          
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 truncate flex items-center">
              {conv.ultimoMensaje.includes('📸') && <Image className="w-4 h-4 mr-1 text-gray-400" />}
              {conv.ultimoMensaje}
            </p>
            <div className="flex items-center space-x-2 text-xs text-gray-500 ml-2">
              <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded">{conv.tipoEvento}</span>
            </div>
          </div>
          
          {/* Info del evento */}
          <div className="mt-2 text-xs text-gray-500 flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <Calendar className="w-3 h-3" />
              <span>{new Date(conv.fechaEvento).toLocaleDateString('es-ES')}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-3 h-3" />
              <span>{conv.invitados}p</span>
            </div>
            <div className="flex items-center space-x-1">
              <DollarSign className="w-3 h-3" />
              <span>${conv.presupuesto}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Menú contextual */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setMenuAbierto(menuAbierto === conv.id ? null : conv.id);
        }}
        className="absolute top-2 right-2 p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-200 rounded transition-all"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {menuAbierto === conv.id && (
        <MenuConversacion conversacion={conv} onClose={() => setMenuAbierto(null)} />
      )}
    </div>
  );

  const MenuConversacion = ({ conversacion, onClose }) => (
    <div className="absolute right-0 top-12 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 w-52">
      <button
        onClick={() => toggleDestacar(conversacion.id)}
        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center space-x-3 transition-colors"
      >
        {conversacion.destacado ? <StarOff className="w-4 h-4" /> : <Star className="w-4 h-4" />}
        <span className="font-medium">{conversacion.destacado ? 'Quitar destacado' : 'Destacar chat'}</span>
      </button>
      
      <button
        onClick={() => toggleSilenciar(conversacion.id)}
        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center space-x-3 transition-colors"
      >
        {conversacion.silenciado ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        <span className="font-medium">{conversacion.silenciado ? 'Activar notificaciones' : 'Silenciar'}</span>
      </button>
      
      <button
        onClick={() => setModalInfo(true)}
        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center space-x-3 transition-colors"
      >
        <Info className="w-4 h-4" />
        <span className="font-medium">Ver información</span>
      </button>
      
      <button
        onClick={() => archivarConversacion(conversacion.id)}
        className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center space-x-3 transition-colors"
      >
        <Archive className="w-4 h-4" />
        <span className="font-medium">Archivar</span>
      </button>
      
      <div className="border-t border-gray-100 mt-2 pt-2">
        <button className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center space-x-3 text-red-600 transition-colors">
          <Trash2 className="w-4 h-4" />
          <span className="font-medium">Eliminar chat</span>
        </button>
      </div>
    </div>
  );

  const ListaConversaciones = () => (
    <div className="w-full lg:w-96 bg-white border-r border-gray-200 flex flex-col min-h-0">
      <HeaderConversaciones />
      
      <div className="flex-1 overflow-y-auto min-h-0">
        {conversacionesFiltradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500 p-4">
            <MessageCircle className="w-12 h-12 mb-4" />
            <p className="text-center">No se encontraron conversaciones</p>
            {busqueda && (
              <button 
                onClick={() => setBusqueda('')}
                className="mt-2 text-emerald-600 hover:text-emerald-700"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {conversacionesFiltradas.map((conv) => (
              <ConversacionItem key={conv.id} conv={conv} />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const ChatVacio = () => (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 min-h-0">
      <div className="text-center max-w-md px-4">
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
          <MessageCircle className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Selecciona una conversación</h3>
        <p className="text-gray-600 mb-6">Elige una conversación de la lista para comenzar a chatear con tus clientes</p>
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <h4 className="font-semibold text-gray-900 mb-2">Consejos para una mejor comunicación:</h4>
          <ul className="text-sm text-gray-600 space-y-1 text-left">
            <li>• Responde rápidamente para mantener la satisfacción del cliente</li>
            <li>• Usa las etiquetas para organizar tus conversaciones</li>
            <li>• Destaca los chats importantes para no perderlos</li>
          </ul>
        </div>
      </div>
    </div>
  );

  const MensajeComponente = ({ mensaje, esConsecutivo, mostrarAvatar }) => {
    const mensajeRespondido = chatSeleccionado?.mensajes.find(m => m.id === mensaje.respondiendo);
    
    return (
      <div className={`flex ${mensaje.enviado ? 'justify-end' : 'justify-start'} ${esConsecutivo ? 'mt-1' : 'mt-4'}`}>
        <div className={`max-w-xs lg:max-w-md ${mensaje.enviado ? 'order-2' : 'order-1'}`}>
          {!mensaje.enviado && mostrarAvatar && (
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-gray-700">{chatSeleccionado.cliente.avatar}</span>
              </div>
              <span className="text-xs text-gray-500">{chatSeleccionado.cliente.nombre}</span>
            </div>
          )}
          
          <div className={`relative group ${
            mensaje.enviado 
              ? 'bg-emerald-500 text-white rounded-2xl rounded-br-md' 
              : 'bg-white text-gray-900 rounded-2xl rounded-bl-md shadow-sm border border-gray-100'
          } overflow-hidden`}>
            
            {/* Mensaje al que responde */}
            {mensajeRespondido && (
              <div className={`p-3 border-l-4 ${
                mensaje.enviado ? 'border-emerald-300 bg-emerald-400' : 'border-gray-300 bg-gray-50'
              }`}>
                <p className={`text-xs ${mensaje.enviado ? 'text-emerald-100' : 'text-gray-600'}`}>
                  Respondiendo a:
                </p>
                <p className={`text-sm ${mensaje.enviado ? 'text-emerald-50' : 'text-gray-700'} truncate`}>
                  {mensajeRespondido.texto || '📸 Imagen'}
                </p>
              </div>
            )}
            
            {/* Imagen si existe */}
            {mensaje.tipo === 'imagen' && (
              <div className="cursor-pointer" onClick={() => setModalImagen(mensaje.imagen)}>
                <img
                  src={mensaje.imagen}
                  alt="Imagen enviada"
                  className="w-full h-auto max-w-sm hover:opacity-90 transition-opacity"
                />
              </div>
            )}
            
            {/* Texto del mensaje */}
            {mensaje.texto && (
              <div className="px-4 py-3">
                <p className="text-sm whitespace-pre-wrap">{mensaje.texto}</p>
              </div>
            )}
            
            {/* Reacción */}
            {mensaje.reaccion && (
              <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 shadow-sm border border-gray-200">
                <span className="text-sm">{mensaje.reaccion}</span>
              </div>
            )}
            
            {/* Footer del mensaje */}
            <div className={`flex items-center justify-between px-4 pb-2 ${
              mensaje.enviado ? 'text-emerald-100' : 'text-gray-400'
            }`}>
              <span className="text-xs">
                {new Date(mensaje.fecha).toLocaleTimeString('es-ES', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
              <div className="flex items-center space-x-1">
                {mensaje.enviado && getEstadoIcon(mensaje.estado)}
                {/* Menú del mensaje */}
                <button
                  onClick={() => setMensajeSeleccionado(mensajeSeleccionado === mensaje.id ? null : mensaje.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-black hover:bg-opacity-10 rounded transition-all"
                >
                  <MoreVertical className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Menú contextual del mensaje */}
          {mensajeSeleccionado === mensaje.id && (
            <div className="absolute right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50 w-40">
              <button
                onClick={() => {
                  setResponderA(mensaje);
                  setMensajeSeleccionado(null);
                }}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2"
              >
                <Reply className="w-4 h-4" />
                <span>Responder</span>
              </button>
              <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2">
                <Copy className="w-4 h-4" />
                <span>Copiar</span>
              </button>
              <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2">
                <Forward className="w-4 h-4" />
                <span>Reenviar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const ChatActivo = () => {
    if (!chatSeleccionado) return <ChatVacio />;

    return (
      <div className="flex-1 flex flex-col bg-white min-h-0">
        {/* Header del chat mejorado */}
        <div className="flex-shrink-0 p-4 border-b border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <button 
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                onClick={() => setChatSeleccionado(null)}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-full flex items-center justify-center shadow-sm">
                  <span className="text-sm font-bold text-white">{chatSeleccionado.cliente.avatar}</span>
                </div>
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getEstadoColor(chatSeleccionado.cliente.estado)}`}></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h3 className="font-bold text-gray-900 truncate">{chatSeleccionado.cliente.nombre}</h3>
                  {chatSeleccionado.destacado && <Star className="w-4 h-4 text-yellow-500 fill-current flex-shrink-0" />}
                  {chatSeleccionado.silenciado && <VolumeX className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                </div>
                
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span className="truncate">
                    {escribiendo ? 'Escribiendo...' : 
                     chatSeleccionado.cliente.estado === 'online' ? 'En línea' : chatSeleccionado.cliente.ultimaVez}
                  </span>
                  <Circle className="w-1 h-1 bg-gray-400 rounded-full flex-shrink-0" />
                  <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded font-medium whitespace-nowrap">
                    {chatSeleccionado.tipoEvento}
                  </span>
                  <Circle className="w-1 h-1 bg-gray-400 rounded-full flex-shrink-0" />
                  <span className="whitespace-nowrap">{chatSeleccionado.invitados} personas</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 flex-shrink-0">
              <button 
                onClick={() => toggleDestacar(chatSeleccionado.id)}
                className={`p-2 rounded-lg transition-colors ${
                  chatSeleccionado.destacado 
                    ? 'text-yellow-500 bg-yellow-50' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title={chatSeleccionado.destacado ? 'Quitar de destacados' : 'Destacar chat'}
              >
                <Star className={`w-5 h-5 ${chatSeleccionado.destacado ? 'fill-current' : ''}`} />
              </button>
              
              <button 
                onClick={() => setModalInfo(true)}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors"
                title="Ver información del cliente"
              >
                <Info className="w-5 h-5" />
              </button>
              
              <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mensajes con scroll mejorado */}
        <div ref={mensajesRef} className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white min-h-0">
          {chatSeleccionado.mensajes.map((mensaje, index) => {
            const mensajeAnterior = chatSeleccionado.mensajes[index - 1];
            const esConsecutivo = mensajeAnterior && 
              mensajeAnterior.enviado === mensaje.enviado && 
              (new Date(mensaje.fecha) - new Date(mensajeAnterior.fecha)) < 300000; // 5 minutos
            const mostrarAvatar = !mensaje.enviado && (!esConsecutivo || index === 0);

            return (
              <MensajeComponente 
                key={mensaje.id} 
                mensaje={mensaje} 
                esConsecutivo={esConsecutivo}
                mostrarAvatar={mostrarAvatar}
              />
            );
          })}
          
          {escribiendo && (
            <div className="flex justify-start mt-4">
              <div className="bg-gray-200 rounded-2xl px-4 py-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Responder a mensaje */}
        {responderA && (
          <div className="flex-shrink-0 px-4 py-3 bg-gray-100 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-600">Respondiendo a:</p>
                <p className="text-sm text-gray-900 truncate">{responderA.texto || '📸 Imagen'}</p>
              </div>
              <button 
                onClick={() => setResponderA(null)}
                className="p-1 hover:bg-gray-200 rounded flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Input de mensaje mejorado */}
        <div className="flex-shrink-0 p-4 bg-white border-t border-gray-200">
          <div className="flex items-end space-x-3">
            <input
              type="file"
              ref={inputFileRef}
              onChange={enviarImagen}
              accept="image/*"
              className="hidden"
            />
            
            <div className="flex space-x-2 flex-shrink-0">
              <button 
                onClick={() => inputFileRef.current?.click()}
                className="p-3 hover:bg-gray-100 rounded-full text-gray-600 transition-colors"
                title="Enviar imagen"
              >
                <Image className="w-5 h-5" />
              </button>
              
              <button 
                className="p-3 hover:bg-gray-100 rounded-full text-gray-600 transition-colors"
                title="Adjuntar archivo"
              >
                <Paperclip className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 relative min-w-0">
              <textarea
                placeholder="Escribe un mensaje..."
                value={mensajeNuevo}
                onChange={(e) => setMensajeNuevo(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    enviarMensaje();
                  }
                }}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none transition-all"
                rows="1"
                style={{ minHeight: '48px', maxHeight: '120px' }}
              />
              <button className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                <Smile className="w-4 h-4" />
              </button>
            </div>
            
            <button
              onClick={enviarMensaje}
              disabled={!mensajeNuevo.trim()}
              className="flex-shrink-0 p-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-full text-white transition-all transform hover:scale-105 disabled:transform-none shadow-lg"
              title="Enviar mensaje"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Modal de información del cliente
  const ModalInfoCliente = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Información del Cliente</h2>
            <button onClick={() => setModalInfo(false)} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Info básica del cliente */}
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-white">{chatSeleccionado?.cliente.avatar}</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900">{chatSeleccionado?.cliente.nombre}</h3>
            <div className="flex items-center justify-center space-x-2 mt-2">
              <div className={`w-3 h-3 rounded-full ${getEstadoColor(chatSeleccionado?.cliente.estado)}`}></div>
              <span className="text-sm text-gray-600">
                {chatSeleccionado?.cliente.estado === 'online' ? 'En línea' : chatSeleccionado?.cliente.ultimaVez}
              </span>
            </div>
          </div>

          {/* Contacto */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Contacto</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{chatSeleccionado?.cliente.telefono}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{chatSeleccionado?.cliente.email}</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{chatSeleccionado?.cliente.direccion}</span>
              </div>
            </div>
          </div>

          {/* Evento */}
          <div className="bg-emerald-50 rounded-xl p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Evento</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Tipo:</span>
                <span className="font-medium">{chatSeleccionado?.tipoEvento}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fecha:</span>
                <span className="font-medium">{new Date(chatSeleccionado?.fechaEvento).toLocaleDateString('es-ES')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Invitados:</span>
                <span className="font-medium">{chatSeleccionado?.invitados} personas</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Presupuesto:</span>
                <span className="font-bold text-emerald-600">${chatSeleccionado?.presupuesto}</span>
              </div>
            </div>
          </div>

          {/* Etiquetas */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Etiquetas</h4>
            <div className="flex flex-wrap gap-2">
              {chatSeleccionado?.etiquetas.map(etiqueta => (
                <span key={etiqueta} className={`px-3 py-1 rounded-full text-sm font-medium ${getEtiquetaColor(etiqueta)}`}>
                  {etiqueta}
                </span>
              ))}
            </div>
          </div>

          {/* Notas */}
          {chatSeleccionado?.notas && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Notas</h4>
              <p className="text-gray-600 bg-gray-50 rounded-lg p-3">{chatSeleccionado.notas}</p>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
          <div className="flex space-x-3">
            <button className="flex-1 bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition-colors">
              Editar información
            </button>
            <button 
              onClick={() => setModalInfo(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Modal de imagen mejorado
  const ModalImagen = () => (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
      <div className="max-w-4xl max-h-full relative">
        <div className="flex justify-between items-center mb-4">
          <div className="text-white">
            <h3 className="font-semibold">Imagen de {chatSeleccionado?.cliente.nombre}</h3>
          </div>
          <div className="flex space-x-2">
            <button className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-lg hover:bg-opacity-30 transition-colors flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Descargar</span>
            </button>
            <button
              onClick={() => setModalImagen(null)}
              className="bg-white bg-opacity-20 text-white p-2 rounded-lg hover:bg-opacity-30 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <img
          src={modalImagen}
          alt="Imagen ampliada"
          className="max-w-full max-h-full rounded-lg shadow-2xl"
        />
      </div>
    </div>
  );

  return (
    <div className="h-full flex bg-gray-100 rounded-xl overflow-hidden shadow-lg">
      {/* Vista móvil */}
      <div className="lg:hidden w-full">
        {chatSeleccionado ? <ChatActivo /> : <ListaConversaciones />}
      </div>
      
      {/* Vista desktop */}
      <div className="hidden lg:flex w-full h-full">
        <ListaConversaciones />
        <ChatActivo />
      </div>

      {/* Modales */}
      {modalImagen && <ModalImagen />}
      {modalInfo && <ModalInfoCliente />}
    </div>
  );
};

export default Mensajes;    