import React, { useState } from 'react';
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
  Users
} from 'lucide-react';

// Importar los componentes de las secciones
import MiSalon from './MiSalon';
import Reservas from './Reservas';
import Calendario from './Calendario';
import Estadisticas from './Estadisticas';
import Mensajes from './Mensajes';

const OwnerDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Datos simulados para el dashboard
  const dashboardStats = {
    reservasEsteMes: 24,
    ingresosMes: 48500,
    calificacion: 4.8,
    totalResenas: 127,
    visitasPerfil: 1234,
    porcentajeCambioReservas: 12,
    porcentajeCambioIngresos: 8,
    porcentajeCambioVisitas: 15
  };

  const reservasRecientes = [
    {
      id: 1,
      cliente: "María González",
      fecha: "15 Dic, 2024",
      hora: "19:00 - 23:00",
      evento: "Cumpleaños",
      estado: "confirmada",
      monto: 2500
    },
    {
      id: 2,
      cliente: "Carlos Ruiz",
      fecha: "20 Dic, 2024",
      hora: "14:00 - 18:00",
      evento: "Reunión Empresarial",
      estado: "pendiente",
      monto: 2000
    },
    {
      id: 3,
      cliente: "Ana Martín",
      fecha: "22 Dic, 2024",
      hora: "16:00 - 02:00",
      evento: "Boda",
      estado: "confirmada",
      monto: 3200
    }
  ];

  const proximosEventos = [
    {
      titulo: "Cumpleaños de 15",
      fecha: "Hoy, 18:00 - 23:00",
      estado: "confirmado"
    },
    {
      titulo: "Reunión Empresarial",
      fecha: "Mañana, 09:00 - 17:00",
      estado: "confirmado"
    },
    {
      titulo: "Boda",
      fecha: "Sábado, 19:00 - 02:00",
      estado: "confirmado"
    }
  ];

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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Resumen de tu actividad y rendimiento</p>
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
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      reserva.estado === 'confirmada' 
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
      return <Estadisticas user={user} />; // ✅ Componente real nuevo
    case 'mensajes':
      return <Mensajes user={user} />; // ✅ Componente real nuevo
    case 'configuracion':
      return (
        <div className="text-center py-12">
          <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Configuración</h3>
          <p className="text-gray-600">Ajustes de tu cuenta y preferencias.</p>
        </div>
      );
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
                  className={`w-full flex items-center space-x-3 px-6 py-3 text-left transition-colors ${
                    activeTab === item.id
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
        <div className="flex-1 p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;