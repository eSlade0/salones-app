import React, { useState } from 'react';
import { 
  Settings,
  User,
  Bell,
  Shield,
  CreditCard,
  Building2,
  Mail,
  Phone,
  MapPin,
  Clock,
  Globe,
  Eye,
  EyeOff,
  Save,
  Upload,
  Camera,
  Edit3,
  Trash2,
  Key,
  Smartphone,
  Monitor,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  AlertCircle,
  Check,
  X,
  Plus,
  Minus,
  Calendar,
  DollarSign,
  Users,
  FileText,
  Download,
  RefreshCw,
  HelpCircle,
  LogOut,
  ChevronRight,
  ChevronDown,
  Zap,
  Palette
} from 'lucide-react';

const Configuracion = ({ user }) => {
  const [seccionActiva, setSeccionActiva] = useState('perfil');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(null);
  
  // Estados para diferentes configuraciones
  const [perfilData, setPerfilData] = useState({
    nombre: user?.nombre || 'Maximo Cesar',
    apellido: user?.apellido || 'Hernandez',
    email: 'maximo@eventum.com',
    telefono: '+54 383 456-7890',
    direccion: 'Av. Belgrano 1234, Catamarca',
    biografia: 'Propietario de salón de eventos con más de 10 años de experiencia en la organización de celebraciones memorables.',
    avatar: null
  });

  const [notificacionesConfig, setNotificacionesConfig] = useState({
    emailReservas: true,
    emailMensajes: true,
    emailPagos: true,
    pushReservas: true,
    pushMensajes: false,
    pushPagos: true,
    smsReservas: false,
    smsPagos: true,
    frecuenciaResumen: 'diario'
  });

  const [seguridadConfig, setSeguridadConfig] = useState({
    autenticacionDosFactor: false,
    sesionesActivas: 3,
    loginNotificaciones: true,
    cambioPasswordReciente: '2024-11-15',
    dispositivosConfiables: [
      { id: 1, nombre: 'MacBook Pro', tipo: 'desktop', ultimoUso: '2024-12-15', actual: true },
      { id: 2, nombre: 'iPhone 14', tipo: 'mobile', ultimoUso: '2024-12-14', actual: false },
      { id: 3, nombre: 'iPad Pro', tipo: 'tablet', ultimoUso: '2024-12-12', actual: false }
    ]
  });

  const [salonConfig, setSalonConfig] = useState({
    nombreSalon: 'Salón Eventos Paradise',
    capacidadMaxima: 200,
    horarioApertura: '09:00',
    horarioCierre: '02:00',
    diasDisponibles: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'],
    tiempoAnticipacion: 7,
    politicaCancelacion: 'flexible',
    deposito: 50,
    precioBase: 3500,
    serviciosIncluidos: [
      { id: 1, nombre: 'Sistema de sonido', incluido: true, costo: 0 },
      { id: 2, nombre: 'Iluminación LED', incluido: true, costo: 0 },
      { id: 3, nombre: 'Aire acondicionado', incluido: true, costo: 0 },
      { id: 4, nombre: 'Decoración básica', incluido: false, costo: 300 },
      { id: 5, nombre: 'Fotografía', incluido: false, costo: 800 },
      { id: 6, nombre: 'Catering', incluido: false, costo: 1200 }
    ]
  });

  const [preferenciasSistema, setPreferenciasSistema] = useState({
    tema: 'claro',
    idioma: 'es',
    moneda: 'ARS',
    formatoFecha: 'DD/MM/YYYY',
    formatoHora: '24h',
    notificacionesSonido: true,
    animaciones: true,
    compactarVistas: false
  });

  // Funciones auxiliares
  const guardarConfiguracion = async () => {
    setGuardando(true);
    setTimeout(() => {
      setGuardando(false);
    }, 2000);
  };

  const getIconoDispositivo = (tipo) => {
    switch (tipo) {
      case 'desktop': return <Monitor className="w-5 h-5" />;
      case 'mobile': return <Smartphone className="w-5 h-5" />;
      case 'tablet': return <Smartphone className="w-5 h-5" />;
      default: return <Monitor className="w-5 h-5" />;
    }
  };

  const secciones = [
    { 
      id: 'perfil', 
      label: 'Perfil', 
      icon: User,
      descripcion: 'Información personal y avatar'
    },
    { 
      id: 'salon', 
      label: 'Mi Salón', 
      icon: Building2,
      descripcion: 'Configuración del salón y servicios'
    },
    { 
      id: 'notificaciones', 
      label: 'Notificaciones', 
      icon: Bell,
      descripcion: 'Alertas por email, SMS y push'
    },
    { 
      id: 'seguridad', 
      label: 'Seguridad', 
      icon: Shield,
      descripcion: 'Contraseña y autenticación'
    },
    { 
      id: 'facturacion', 
      label: 'Facturación', 
      icon: CreditCard,
      descripcion: 'Métodos de pago y facturas'
    },
    { 
      id: 'sistema', 
      label: 'Sistema', 
      icon: Settings,
      descripcion: 'Preferencias de la aplicación'
    }
  ];

  // Componentes de cada sección

  const SeccionPerfil = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Perfil Personal</h3>
        <p className="text-gray-600">Actualiza tu información personal y foto de perfil</p>
      </div>

      {/* Avatar */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Foto de Perfil</h4>
        <div className="flex items-center space-x-6">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg">
              {perfilData.avatar ? (
                <img src={perfilData.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                `${perfilData.nombre[0]}${perfilData.apellido[0]}`
              )}
            </div>
            <button className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors">
              <Camera className="w-4 h-4 text-gray-600" />
            </button>
          </div>
          
          <div className="flex-1">
            <div className="flex space-x-3">
              <button className="bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition-colors">
                <Upload className="w-4 h-4 inline mr-2" />
                Subir nueva foto
              </button>
              <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                Eliminar
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Formatos permitidos: JPG, PNG. Tamaño máximo: 2MB
            </p>
          </div>
        </div>
      </div>

      {/* Información personal */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Información Personal</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nombre</label>
            <input
              type="text"
              value={perfilData.nombre}
              onChange={(e) => setPerfilData({...perfilData, nombre: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Apellido</label>
            <input
              type="text"
              value={perfilData.apellido}
              onChange={(e) => setPerfilData({...perfilData, apellido: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={perfilData.email}
              onChange={(e) => setPerfilData({...perfilData, email: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
            <input
              type="tel"
              value={perfilData.telefono}
              onChange={(e) => setPerfilData({...perfilData, telefono: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
          <input
            type="text"
            value={perfilData.direccion}
            onChange={(e) => setPerfilData({...perfilData, direccion: e.target.value})}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Biografía</label>
          <textarea
            value={perfilData.biografia}
            onChange={(e) => setPerfilData({...perfilData, biografia: e.target.value})}
            rows="4"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Cuéntanos sobre ti y tu experiencia..."
          />
        </div>
      </div>
    </div>
  );

  const SeccionSalon = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Configuración del Salón</h3>
        <p className="text-gray-600">Administra la información y servicios de tu salón</p>
      </div>

      {/* Información básica del salón */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Información Básica</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Nombre del Salón</label>
            <input
              type="text"
              value={salonConfig.nombreSalon}
              onChange={(e) => setSalonConfig({...salonConfig, nombreSalon: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Capacidad Máxima</label>
            <input
              type="number"
              value={salonConfig.capacidadMaxima}
              onChange={(e) => setSalonConfig({...salonConfig, capacidadMaxima: parseInt(e.target.value)})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Precio Base</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                value={salonConfig.precioBase}
                onChange={(e) => setSalonConfig({...salonConfig, precioBase: parseInt(e.target.value)})}
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Horario de Apertura</label>
            <input
              type="time"
              value={salonConfig.horarioApertura}
              onChange={(e) => setSalonConfig({...salonConfig, horarioApertura: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Horario de Cierre</label>
            <input
              type="time"
              value={salonConfig.horarioCierre}
              onChange={(e) => setSalonConfig({...salonConfig, horarioCierre: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Políticas */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Políticas y Restricciones</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tiempo de Anticipación (días)</label>
            <input
              type="number"
              value={salonConfig.tiempoAnticipacion}
              onChange={(e) => setSalonConfig({...salonConfig, tiempoAnticipacion: parseInt(e.target.value)})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Depósito Requerido (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={salonConfig.deposito}
              onChange={(e) => setSalonConfig({...salonConfig, deposito: parseInt(e.target.value)})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Política de Cancelación</label>
            <select
              value={salonConfig.politicaCancelacion}
              onChange={(e) => setSalonConfig({...salonConfig, politicaCancelacion: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="flexible">Flexible - Cancelación gratuita hasta 24h antes</option>
              <option value="moderada">Moderada - Cancelación gratuita hasta 72h antes</option>
              <option value="estricta">Estricta - Sin reembolso por cancelaciones</option>
            </select>
          </div>
        </div>
      </div>

      {/* Servicios */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Servicios Disponibles</h4>
        
        <div className="space-y-4">
          {salonConfig.serviciosIncluidos.map((servicio) => (
            <div key={servicio.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  checked={servicio.incluido}
                  onChange={(e) => setSalonConfig({
                    ...salonConfig,
                    serviciosIncluidos: salonConfig.serviciosIncluidos.map(s => 
                      s.id === servicio.id ? {...s, incluido: e.target.checked} : s
                    )
                  })}
                  className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                />
                <div>
                  <p className="font-medium text-gray-900">{servicio.nombre}</p>
                  <p className="text-sm text-gray-500">
                    {servicio.incluido ? 'Incluido en el precio base' : `Costo adicional: $${servicio.costo}`}
                  </p>
                </div>
              </div>
              
              {!servicio.incluido && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">$</span>
                  <input
                    type="number"
                    value={servicio.costo}
                    onChange={(e) => setSalonConfig({
                      ...salonConfig,
                      serviciosIncluidos: salonConfig.serviciosIncluidos.map(s => 
                        s.id === servicio.id ? {...s, costo: parseInt(e.target.value)} : s
                      )
                    })}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const SeccionNotificaciones = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Configuración de Notificaciones</h3>
        <p className="text-gray-600">Personaliza cómo y cuándo recibir notificaciones</p>
      </div>

      {/* Email */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Mail className="w-6 h-6 text-emerald-600" />
          <h4 className="text-lg font-semibold text-gray-900">Notificaciones por Email</h4>
        </div>
        
        <div className="space-y-4">
          {[
            { key: 'emailReservas', label: 'Nuevas reservas', desc: 'Cuando un cliente hace una reserva' },
            { key: 'emailMensajes', label: 'Nuevos mensajes', desc: 'Cuando recibes un mensaje de un cliente' },
            { key: 'emailPagos', label: 'Pagos y transacciones', desc: 'Confirmaciones de pago y facturas' }
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div>
                <p className="font-medium text-gray-900">{item.label}</p>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificacionesConfig[item.key]}
                  onChange={(e) => setNotificacionesConfig({
                    ...notificacionesConfig,
                    [item.key]: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Push */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Bell className="w-6 h-6 text-blue-600" />
          <h4 className="text-lg font-semibold text-gray-900">Notificaciones Push</h4>
        </div>
        
        <div className="space-y-4">
          {[
            { key: 'pushReservas', label: 'Nuevas reservas', desc: 'Alertas instantáneas en tu dispositivo' },
            { key: 'pushMensajes', label: 'Nuevos mensajes', desc: 'Notificaciones de chat en tiempo real' },
            { key: 'pushPagos', label: 'Pagos confirmados', desc: 'Cuando se completa un pago' }
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div>
                <p className="font-medium text-gray-900">{item.label}</p>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificacionesConfig[item.key]}
                  onChange={(e) => setNotificacionesConfig({
                    ...notificacionesConfig,
                    [item.key]: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* SMS */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Smartphone className="w-6 h-6 text-green-600" />
          <h4 className="text-lg font-semibold text-gray-900">Notificaciones SMS</h4>
        </div>
        
        <div className="space-y-4">
          {[
            { key: 'smsReservas', label: 'Nuevas reservas', desc: 'SMS cuando tengas una reserva nueva' },
            { key: 'smsPagos', label: 'Pagos importantes', desc: 'SMS para confirmaciones de pago' }
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div>
                <p className="font-medium text-gray-900">{item.label}</p>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificacionesConfig[item.key]}
                  onChange={(e) => setNotificacionesConfig({
                    ...notificacionesConfig,
                    [item.key]: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Frecuencia de resúmenes */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Resumen de Actividades</h4>
        <p className="text-gray-600 mb-6">Recibe un resumen de tu actividad por email</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { value: 'diario', label: 'Diario', desc: 'Cada día a las 8:00 AM' },
            { value: 'semanal', label: 'Semanal', desc: 'Cada lunes' },
            { value: 'mensual', label: 'Mensual', desc: 'El primer día del mes' }
          ].map(option => (
            <label
              key={option.value}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                notificacionesConfig.frecuenciaResumen === option.value
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <input
                type="radio"
                name="frecuenciaResumen"
                value={option.value}
                checked={notificacionesConfig.frecuenciaResumen === option.value}
                onChange={(e) => setNotificacionesConfig({
                  ...notificacionesConfig,
                  frecuenciaResumen: e.target.value
                })}
                className="sr-only"
              />
              <div className="text-center">
                <p className="font-medium text-gray-900">{option.label}</p>
                <p className="text-sm text-gray-500 mt-1">{option.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const SeccionSeguridad = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Seguridad de la Cuenta</h3>
        <p className="text-gray-600">Protege tu cuenta con configuraciones de seguridad avanzadas</p>
      </div>

      {/* Cambiar contraseña */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Cambiar Contraseña</h4>
        
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña Actual</label>
            <div className="relative">
              <input
                type={mostrarPassword ? "text" : "password"}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Ingresa tu contraseña actual"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {mostrarPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nueva Contraseña</label>
            <input
              type="password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="Ingresa tu nueva contraseña"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar Nueva Contraseña</label>
            <input
              type="password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="Confirma tu nueva contraseña"
            />
          </div>

          <button className="bg-emerald-500 text-white px-6 py-3 rounded-lg hover:bg-emerald-600 transition-colors">
            Cambiar Contraseña
          </button>

          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <AlertCircle className="w-4 h-4" />
            <span>Última actualización: {seguridadConfig.cambioPasswordReciente}</span>
          </div>
        </div>
      </div>

      {/* Autenticación de dos factores */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-lg font-semibold text-gray-900">Autenticación de Dos Factores</h4>
            <p className="text-gray-600">Agrega una capa extra de seguridad a tu cuenta</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={seguridadConfig.autenticacionDosFactor}
              onChange={(e) => setSeguridadConfig({
                ...seguridadConfig,
                autenticacionDosFactor: e.target.checked
              })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>

        {seguridadConfig.autenticacionDosFactor && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-emerald-800 mb-2">
              <Check className="w-5 h-5" />
              <span className="font-medium">Autenticación de dos factores activada</span>
            </div>
            <p className="text-emerald-700 text-sm mb-3">
              Tu cuenta está protegida con autenticación de dos factores usando tu aplicación autenticadora.
            </p>
            <button className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
              Ver códigos de respaldo
            </button>
          </div>
        )}

        {!seguridadConfig.autenticacionDosFactor && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-yellow-800 mb-2">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Recomendamos activar 2FA</span>
            </div>
            <p className="text-yellow-700 text-sm">
              Protege tu cuenta con un código adicional desde tu teléfono.
            </p>
          </div>
        )}
      </div>

      {/* Dispositivos conectados */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Dispositivos Conectados</h4>
        
        <div className="space-y-4">
          {seguridadConfig.dispositivosConfiables.map((dispositivo) => (
            <div key={dispositivo.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-gray-100 rounded-lg">
                  {getIconoDispositivo(dispositivo.tipo)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {dispositivo.nombre}
                    {dispositivo.actual && (
                      <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                        Dispositivo actual
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-500">
                    Último acceso: {dispositivo.ultimoUso}
                  </p>
                </div>
              </div>
              
              {!dispositivo.actual && (
                <button className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Sesiones Activas</p>
              <p className="text-sm text-gray-500">{seguridadConfig.sesionesActivas} sesiones abiertas</p>
            </div>
            <button className="text-red-600 hover:text-red-700 px-4 py-2 border border-red-300 rounded-lg hover:bg-red-50 transition-colors">
              Cerrar todas las sesiones
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const SeccionFacturacion = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Facturación y Pagos</h3>
        <p className="text-gray-600">Gestiona tus métodos de pago y revisa tu historial de facturación</p>
      </div>

      {/* Plan actual */}
      <div className="bg-gradient-to-r from-emerald-500 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xl font-bold mb-2">Plan Profesional</h4>
            <p className="text-emerald-100 mb-4">
              Hasta 500 reservas por mes • Chat ilimitado • Estadísticas avanzadas
            </p>
            <div className="flex items-center space-x-4">
              <span className="text-2xl font-bold">$29.99</span>
              <span className="text-emerald-100">/mes</span>
            </div>
          </div>
          <div className="text-center">
            <Zap className="w-12 h-12 mx-auto mb-2" />
            <button className="bg-white text-emerald-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors">
              Cambiar Plan
            </button>
          </div>
        </div>
      </div>

      {/* Métodos de pago */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-lg font-semibold text-gray-900">Métodos de Pago</h4>
          <button className="bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600 transition-colors">
            <Plus className="w-4 h-4 inline mr-2" />
            Agregar Método
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Visa terminada en 4242</p>
                <p className="text-sm text-gray-500">Vence 12/2027 • Método principal</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="text-gray-600 hover:text-gray-800 p-2">
                <Edit3 className="w-4 h-4" />
              </button>
              <button className="text-red-600 hover:text-red-700 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-8 bg-gradient-to-r from-red-600 to-pink-600 rounded flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Mastercard terminada en 8888</p>
                <p className="text-sm text-gray-500">Vence 08/2026</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="text-gray-600 hover:text-gray-800 p-2">
                <Edit3 className="w-4 h-4" />
              </button>
              <button className="text-red-600 hover:text-red-700 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Historial de facturación */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-lg font-semibold text-gray-900">Historial de Facturación</h4>
          <button className="text-emerald-600 hover:text-emerald-700 px-4 py-2 border border-emerald-300 rounded-lg hover:bg-emerald-50 transition-colors">
            <Download className="w-4 h-4 inline mr-2" />
            Descargar Todo
          </button>
        </div>

        <div className="space-y-3">
          {[
            { fecha: '01 Dic 2024', concepto: 'Plan Profesional - Diciembre', monto: '$29.99', estado: 'Pagado' },
            { fecha: '01 Nov 2024', concepto: 'Plan Profesional - Noviembre', monto: '$29.99', estado: 'Pagado' },
            { fecha: '01 Oct 2024', concepto: 'Plan Profesional - Octubre', monto: '$29.99', estado: 'Pagado' },
            { fecha: '01 Sep 2024', concepto: 'Plan Profesional - Septiembre', monto: '$29.99', estado: 'Pagado' }
          ].map((factura, index) => (
            <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{factura.concepto}</p>
                  <p className="text-sm text-gray-500">{factura.fecha}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="font-medium text-gray-900">{factura.monto}</p>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    {factura.estado}
                  </span>
                </div>
                <button className="text-gray-400 hover:text-gray-600 p-2">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const SeccionSistema = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Preferencias del Sistema</h3>
        <p className="text-gray-600">Personaliza la apariencia y comportamiento de la aplicación</p>
      </div>

      {/* Apariencia */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Apariencia</h4>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">Tema</label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { value: 'claro', label: 'Claro', icon: Sun },
                { value: 'oscuro', label: 'Oscuro', icon: Moon },
                { value: 'auto', label: 'Automático', icon: Monitor }
              ].map(tema => (
                <label
                  key={tema.value}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    preferenciasSistema.tema === tema.value
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="tema"
                    value={tema.value}
                    checked={preferenciasSistema.tema === tema.value}
                    onChange={(e) => setPreferenciasSistema({
                      ...preferenciasSistema,
                      tema: e.target.value
                    })}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <tema.icon className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                    <p className="font-medium text-gray-900">{tema.label}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Idioma</label>
              <select
                value={preferenciasSistema.idioma}
                onChange={(e) => setPreferenciasSistema({
                  ...preferenciasSistema,
                  idioma: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="es">Español</option>
                <option value="en">English</option>
                <option value="pt">Português</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Moneda</label>
              <select
                value={preferenciasSistema.moneda}
                onChange={(e) => setPreferenciasSistema({
                  ...preferenciasSistema,
                  moneda: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="ARS">Peso Argentino (ARS)</option>
                <option value="USD">Dólar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Formatos */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Formatos</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Formato de Fecha</label>
            <select
              value={preferenciasSistema.formatoFecha}
              onChange={(e) => setPreferenciasSistema({
                ...preferenciasSistema,
                formatoFecha: e.target.value
              })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY (15/12/2024)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY (12/15/2024)</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD (2024-12-15)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Formato de Hora</label>
            <select
              value={preferenciasSistema.formatoHora}
              onChange={(e) => setPreferenciasSistema({
                ...preferenciasSistema,
                formatoHora: e.target.value
              })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="24h">24 horas (15:30)</option>
              <option value="12h">12 horas (3:30 PM)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Comportamiento */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Comportamiento</h4>
        
        <div className="space-y-4">
          {[
            { 
              key: 'notificacionesSonido', 
              label: 'Sonidos de notificación', 
              desc: 'Reproducir sonidos cuando lleguen notificaciones',
              icon: Volume2
            },
            { 
              key: 'animaciones', 
              label: 'Animaciones', 
              desc: 'Mostrar animaciones y transiciones suaves',
              icon: Zap
            },
            { 
              key: 'compactarVistas', 
              label: 'Vistas compactas', 
              desc: 'Mostrar más información en menos espacio',
              icon: Monitor
            }
          ].map(pref => (
            <div key={pref.key} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div className="flex items-center space-x-4">
                <pref.icon className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">{pref.label}</p>
                  <p className="text-sm text-gray-500">{pref.desc}</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferenciasSistema[pref.key]}
                  onChange={(e) => setPreferenciasSistema({
                    ...preferenciasSistema,
                    [pref.key]: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Zona de peligro */}
      <div className="bg-white rounded-xl border border-red-200 p-6">
        <h4 className="text-lg font-semibold text-red-900 mb-6 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          Zona de Peligro
        </h4>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
            <div>
              <p className="font-medium text-red-900">Exportar Datos</p>
              <p className="text-sm text-red-700">Descarga todos tus datos en formato JSON</p>
            </div>
            <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
              Exportar
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
            <div>
              <p className="font-medium text-red-900">Eliminar Cuenta</p>
              <p className="text-sm text-red-700">Esta acción no se puede deshacer</p>
            </div>
            <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
              Eliminar Cuenta
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const BarraLateral = () => (
    <div className="w-full lg:w-80 bg-white border-r border-gray-200 p-6">
      <div className="space-y-2">
        {secciones.map((seccion) => {
          const Icon = seccion.icon;
          return (
            <button
              key={seccion.id}
              onClick={() => setSeccionActiva(seccion.id)}
              className={`w-full flex items-center space-x-3 p-4 rounded-xl text-left transition-colors ${
                seccionActiva === seccion.id
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <div className="flex-1">
                <p className="font-medium">{seccion.label}</p>
                <p className="text-xs text-gray-500">{seccion.descripcion}</p>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {/* Ayuda */}
      <div className="mt-8 p-4 bg-blue-50 rounded-xl">
        <div className="flex items-center space-x-3 mb-3">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h5 className="font-medium text-blue-900">¿Necesitas ayuda?</h5>
        </div>
        <p className="text-sm text-blue-700 mb-3">
          Consulta nuestra documentación o contacta soporte
        </p>
        <div className="flex space-x-2">
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            Ver Ayuda
          </button>
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            Contactar
          </button>
        </div>
      </div>
    </div>
  );

  const renderSeccionActiva = () => {
    switch (seccionActiva) {
      case 'perfil':
        return <SeccionPerfil />;
      case 'salon':
        return <SeccionSalon />;
      case 'notificaciones':
        return <SeccionNotificaciones />;
      case 'seguridad':
        return <SeccionSeguridad />;
      case 'facturacion':
        return <SeccionFacturacion />;
      case 'sistema':
        return <SeccionSistema />;
      default:
        return <SeccionPerfil />;
    }
  };

  return (
    <div className="h-full flex bg-gray-50">
      {/* Barra lateral */}
      <BarraLateral />

      {/* Contenido principal */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          {renderSeccionActiva()}

          {/* Botón de guardar flotante */}
          <div className="fixed bottom-8 right-8">
            <button
              onClick={guardarConfiguracion}
              disabled={guardando}
              className={`bg-emerald-500 text-white px-6 py-3 rounded-full shadow-lg hover:bg-emerald-600 transition-all transform hover:scale-105 ${
                guardando ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {guardando ? (
                <RefreshCw className="w-5 h-5 animate-spin inline mr-2" />
              ) : (
                <Save className="w-5 h-5 inline mr-2" />
              )}
              {guardando ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Configuracion;