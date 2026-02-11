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

    if (activeTab === 'dashboard') {
      fetchStats();
    }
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
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Reservas Este Mes</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardStats.reservasEsteMes}</p>
                <p className="text-green-600 text-sm font-medium">
                  +{dashboardStats.porcentajeCambioReservas}% vs mes anterior
                </p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-full">
                <ClipboardList className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Ingresos */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Ingresos</p>
                <p className="text-3xl font-bold text-gray-900">${dashboardStats.ingresosMes.toLocaleString()}</p>
                <p className="text-green-600 text-sm font-medium">
                  +{dashboardStats.porcentajeCambioIngresos}% vs mes anterior
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Calificación */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Calificación</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardStats.calificacion}</p>
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="text-gray-500 text-sm">({dashboardStats.totalResenas} reseñas)</span>
                </div>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* Visitas al Perfil */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Visitas al Perfil</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardStats.visitasPerfil.toLocaleString()}</p>
                <p className="text-green-600 text-sm font-medium">
                  +{dashboardStats.porcentajeCambioVisitas}% esta semana
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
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
        return <Reservas user={user} />; // ✅ Componente real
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
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
          <div className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">Eventum</h2>
                <p className="text-sm text-gray-500">Perfil de Propietario</p>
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

          {/* Navegación */}
          <nav className="mt-6">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-6 py-3 text-left transition-colors ${activeTab === item.id
                      ? 'bg-emerald-50 border-r-2 border-emerald-500 text-emerald-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  {item.id === 'mensajes' && (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-1">2</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Contenido principal */}
        <div className="flex-1 p-8 overflow-hidden flex flex-col">
          <div className="h-full flex-1 min-h-0">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;