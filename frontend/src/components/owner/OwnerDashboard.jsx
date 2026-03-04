import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Building2,
  Calendar,
  MessageCircle,
  Settings,
  ClipboardList,
  TrendingUp,
  Eye,
  Star,
  DollarSign,
  CalendarDays,
  Users,
  Loader2
} from 'lucide-react';
import { estadisticasApi } from '../../api/estadisticasApi';
import { salonesApi } from '../../api/salonesApi';

// Importar los componentes de las secciones
import MiSalon from './salon/MiSalon';
import Reservas from './Reservas';
import Calendario from './Calendario';
import Estadisticas from './Estadisticas';
import Mensajes from './Mensajes';
import Configuracion from './Configuracion';

const OwnerDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [salones, setSalones] = useState([]);
  const [salonSeleccionado, setSalonSeleccionado] = useState(''); // '' para todos, ID para específico
  const [mensajesSinLeer, setMensajesSinLeer] = useState(0);

  // Cargar salones del propietario
  useEffect(() => {
    const fetchSalones = async () => {
      try {
        const data = await salonesApi.getSalonesPropietario();
        setSalones(data);

        // Si solo tiene un salón, seleccionarlo por defecto
        if (data.length === 1) {
          setSalonSeleccionado(data[0].id);
        }
      } catch (error) {
        console.error('Error al cargar salones:', error);
      }
    };
    fetchSalones();
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const salonId = salonSeleccionado === '' ? null : salonSeleccionado;
        const data = await estadisticasApi.getEstadisticasDashboard(salonId);
        setStats(data);
      } catch (error) {
        console.error('Error al cargar estadísticas:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchMensajesNoLeidos = async () => {
        try {
            // Re-use API logic from the Mensajes component but lightweight
            const authStr = localStorage.getItem('user');
            if(authStr) {
                const asUser = JSON.parse(authStr);
                const esPropietario = asUser && (asUser.rol === 'propietario' || asUser.rol === 2);
                if(esPropietario){
                    const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/mensajes/propietario/conversaciones`, {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${localStorage.getItem('token')}`
                        }
                    });
                    
                    if(response.ok){
                        const data = await response.json();
                        // Sum up unread conversations
                        const totalSinLeer = data.reduce((acc, curr) => acc + (parseInt(curr.no_leidos) || 0), 0);
                        setMensajesSinLeer(totalSinLeer);
                    }
                }
            }
        } catch(err){
            console.error('Error al calcular mensajes sin leer base:', err);
        }
    };

    if (activeTab === 'dashboard') {
      fetchStats();
    }
    fetchMensajesNoLeidos();
    
    // Refresh indicator unread messages count periodically
    const inId = setInterval(fetchMensajesNoLeidos, 30000);
    return () => clearInterval(inId);
  }, [activeTab, salonSeleccionado]);

  if (loading && activeTab === 'dashboard') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
      </div>
    );
  }

  // Datos del dashboard (mapeados desde la API o valores por defecto)
  const dashboardStats = {
    reservasEsteMes: stats?.metricas?.reservasTotales?.valor || 0,
    ingresosMes: stats?.ingresos?.mesActual || 0,
    calificacion: stats?.resenas?.promedio || 0,
    totalResenas: stats?.resenas?.total || 0,
    visitasPerfil: stats?.metricas?.visitasTotales?.valor || 0,
    porcentajeCambioReservas: stats?.metricas?.reservasTotales?.cambio || 0,
    porcentajeCambioIngresos: stats?.ingresos?.crecimiento || 0,
    porcentajeCambioVisitas: stats?.metricas?.visitasTotales?.cambio || 0
  };

  const reservasRecientes = stats?.reservasRecientes?.map(reserva => ({
    id: reserva.id,
    cliente: reserva.cliente_nombre,
    fecha: new Date(reserva.fecha_evento).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }),
    hora: reserva.hora_inicio.slice(0, 5), // 'HH:MM:SS' -> 'HH:MM'
    evento: reserva.salon_nombre,
    estado: reserva.estado,
    monto: parseFloat(reserva.precio_total)
  })) || [];

  const proximosEventos = stats?.proximosEventos?.map(evento => ({
    titulo: evento.cliente_nombre, // Usamos el nombre del cliente como título del evento
    fecha: `${new Date(evento.fecha_evento).toLocaleDateString('es-AR', { weekday: 'long' })}, ${evento.hora_inicio.slice(0, 5)} - ${evento.hora_fin.slice(0, 5)}`,
    estado: evento.estado
  })) || [];

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'salon', label: 'Mi Salón', icon: Building2 },
    { id: 'reservas', label: 'Reservas', icon: ClipboardList },
    { id: 'calendario', label: 'Calendario', icon: Calendar },
    { id: 'estadisticas', label: 'Estadísticas', icon: TrendingUp },
    { id: 'mensajes', label: 'Mensajes', icon: MessageCircle },
    { id: 'configuracion', label: 'Configuración', icon: Settings }
  ];

  const renderDashboardContent = () => {
    return (
      <div className="space-y-6">
        {/* Título */}
        {/* Título y Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Resumen de tu actividad y rendimiento</p>
          </div>

          <div className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
            <Building2 className="w-5 h-5 text-gray-400" />
            <select
              value={salonSeleccionado}
              onChange={(e) => setSalonSeleccionado(e.target.value ? parseInt(e.target.value) : '')}
              className="border-none text-sm font-medium text-gray-700 focus:ring-0 cursor-pointer bg-transparent outline-none min-w-[200px]"
            >
              <option value="">Todos los salones</option>
              {salones.map(salon => (
                <option key={salon.id} value={salon.id}>{salon.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Tarjetas de estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Reservas Este Mes */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Reservas Mes</p>
                <div className="flex items-baseline space-x-2 mt-1">
                  <p className="text-3xl font-bold text-gray-900">{dashboardStats.reservasEsteMes}</p>
                </div>
                <p className="text-emerald-600 text-xs font-bold mt-2 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +{dashboardStats.porcentajeCambioReservas}%
                </p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-2xl group-hover:bg-emerald-100 transition-colors">
                <ClipboardList className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Ingresos */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Ingresos</p>
                <div className="flex items-baseline space-x-1 mt-1">
                  <p className="text-3xl font-bold text-gray-900">${dashboardStats.ingresosMes.toLocaleString()}</p>
                </div>
                <p className="text-blue-600 text-xs font-bold mt-2 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +{dashboardStats.porcentajeCambioIngresos}%
                </p>
              </div>
              <div className="p-3 bg-blue-50 rounded-2xl group-hover:bg-blue-100 transition-colors">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Calificación */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Calificación</p>
                <div className="flex items-center space-x-2 mt-1">
                  <p className="text-3xl font-bold text-gray-900">{dashboardStats.calificacion}</p>
                  <div className="flex">
                    {[...Array(1)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <p className="text-gray-400 text-xs font-medium mt-2">
                  Basado en {dashboardStats.totalResenas} reseñas
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-2xl group-hover:bg-yellow-100 transition-colors">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* Visitas al Perfil */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Visitas</p>
                <div className="flex items-baseline space-x-2 mt-1">
                  <p className="text-3xl font-bold text-gray-900">{dashboardStats.visitasPerfil.toLocaleString()}</p>
                </div>
                <p className="text-purple-600 text-xs font-bold mt-2 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +{dashboardStats.porcentajeCambioVisitas}% semana
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded-2xl group-hover:bg-purple-100 transition-colors">
                <Eye className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal en dos columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Reservas Recientes */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Reservas Recientes</h2>
            <div className="space-y-4">
              {reservasRecientes.map((reserva) => (
                <div key={reserva.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{reserva.cliente}</p>
                      <p className="text-sm text-gray-500">{reserva.fecha} • {reserva.hora}</p>
                      <p className="text-sm text-gray-600">{reserva.evento}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${reserva.monto}</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${reserva.estado === 'confirmada'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                      }`}>
                      {reserva.estado === 'confirmada' ? 'Confirmada' : 'Pendiente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Próximos Eventos */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Próximos Eventos</h2>
            <div className="space-y-4">
              {proximosEventos.map((evento, index) => (
                <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{evento.titulo}</p>
                    <p className="text-sm text-gray-500">{evento.fecha}</p>
                  </div>
                  <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                    {evento.estado}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboardContent();
      case 'salon':
        return <MiSalon user={user} />; // ✅ Componente real
      case 'reservas':
        return <Reservas user={user} salones={salones} salonId={salonSeleccionado === '' ? '' : salonSeleccionado} onSalonChange={setSalonSeleccionado} />; // ✅ Componente real
      case 'calendario':
        return <Calendario user={user} />; // ✅ Componente real
      case 'estadisticas':
        return <Estadisticas user={user} salonId={salonSeleccionado === '' ? null : salonSeleccionado} salones={salones} onSalonChange={setSalonSeleccionado} />;
      case 'mensajes':
        return <Mensajes user={user} />; // ✅ Componente real nuevo
      case 'configuracion':
        return <Configuracion user={user} />;
      default:
        return renderDashboardContent();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16">
      <div className="flex flex-1 w-full relative">
        <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 fixed top-16 left-0 bottom-0 z-30 overflow-y-auto shadow-sm">
          {/* Cabecera del Sidebar */}
          <div className="px-6 py-5 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Panel Propietario</h2>
                <p className="text-[10px] text-gray-500 font-medium">EVENTUM MANAGEMENT</p>
              </div>
            </div>
          </div>

          {/* Información del usuario */}
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-700">
                  {user.nombre ? user.nombre[0].toUpperCase() : 'U'}
                </span>
              </div>
              <div>
                <p className="font-medium text-gray-900">{user.nombre} {user.apellido}</p>
                <p className="text-sm text-gray-500">Propietario</p>
              </div>
            </div>
          </div>

          {/* Navegación Desktop */}
          <nav className="p-4 space-y-1 flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                      ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                  {item.id === 'mensajes' && mensajesSinLeer > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-[10px] rounded-full px-2 h-5 flex items-center justify-center font-bold">
                      {mensajesSinLeer > 99 ? '+99' : mensajesSinLeer}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Contenido principal */}
        <main className="flex-1 lg:ml-64 overflow-y-auto bg-gray-50 min-h-[calc(100vh-4rem)] flex flex-col w-full overflow-x-hidden">

          {/* Navegación Mobile: Scroll Horizontal */}
          <div className="lg:hidden w-full overflow-hidden bg-white shadow-sm border-b border-gray-200 sticky top-0 z-20">
            <div className="overflow-x-auto hide-scrollbar scroll-smooth flex w-full">
              <div className="flex px-2 w-max min-w-full">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex flex-col items-center justify-center px-4 py-3 min-w-[80px] text-sm font-medium transition-colors whitespace-nowrap border-b-2 relative ${isActive
                          ? "border-emerald-500 text-emerald-600 bg-emerald-50"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                      <Icon className={`w-5 h-5 mb-1 ${isActive ? "text-emerald-600" : "text-gray-400"}`} />
                      {item.label}
                      {item.id === 'mensajes' && mensajesSinLeer > 0 && (
                        <span className="absolute top-2 right-2 px-1.5 min-w-[16px] bg-red-500 text-white text-[10px] rounded-full h-4 flex items-center justify-center font-bold">
                          {mensajesSinLeer > 99 ? '+99' : mensajesSinLeer}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:p-8 pb-10 w-full overflow-x-auto">
            <div className="animate-in fade-in duration-500 w-full">
              {renderContent()}
            </div>
            {/* Espaciador final para que no quede pegado abajo */}
            <div className="h-20 w-full"></div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default OwnerDashboard;