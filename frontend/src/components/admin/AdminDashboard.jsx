import React, { useState } from 'react';
import { 
  Shield,
  Users,
  Building2,
  MessageSquare,
  BarChart3,
  FileCheck,
  Settings,
  UserCheck,
  Home
} from 'lucide-react';

// Importar los componentes de las secciones
import DashboardAdmin from './DashboardAdmin';
import UsuariosAdmin from './UsuariosAdmin';
import SolicitudesAdmin from './SolicitudesAdmin';
import ModeracionAdmin from './ModeracionAdmin';

const AdminDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const menuItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      icon: Home,
      descripcion: 'Vista general del sistema'
    },
    { 
      id: 'usuarios', 
      label: 'Usuarios', 
      icon: Users,
      descripcion: 'Gestión de clientes'
    },
    { 
      id: 'propietarios', 
      label: 'Propietarios', 
      icon: UserCheck,
      descripcion: 'Gestión de propietarios'
    },
    { 
      id: 'salones', 
      label: 'Salones', 
      icon: Building2,
      descripcion: 'Gestión de salones'
    },
    { 
      id: 'solicitudes', 
      label: 'Solicitudes', 
      icon: FileCheck,
      descripcion: 'Nuevas solicitudes de salones',
      badge: 12
    },
    { 
      id: 'moderacion', 
      label: 'Moderación', 
      icon: MessageSquare,
      descripcion: 'Reportes de chat',
      badge: 5
    },
    { 
      id: 'estadisticas', 
      label: 'Estadísticas', 
      icon: BarChart3,
      descripcion: 'Métricas de la plataforma'
    },
    { 
      id: 'configuracion', 
      label: 'Configuración', 
      icon: Settings,
      descripcion: 'Ajustes del sistema'
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardAdmin user={user} />;
      case 'usuarios':
        return <UsuariosAdmin user={user} />;;
      case 'solicitudes':
        return <SolicitudesAdmin user={user} />;
      case 'moderacion':
        return <ModeracionAdmin user={user} />;
      default:
        return <DashboardAdmin user={user} />;
    }
  };

  return (
    <div className="pt-16 min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      <div className="flex">
        {/* Sidebar - Diseño diferenciado del propietario */}
        <div className="w-64 bg-gradient-to-b from-purple-900 to-indigo-900 shadow-2xl border-r border-purple-800 min-h-screen fixed">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-white text-lg">Eventum Admin</h2>
                <p className="text-xs text-purple-200">Panel de Control</p>
              </div>
            </div>
          </div>

          {/* Información del admin */}
          <div className="px-6 py-4 border-b border-purple-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-sm font-bold text-white">
                  {user?.nombre?.[0]?.toUpperCase() || 'A'}
                </span>
              </div>
              <div>
                <p className="font-semibold text-white">{user?.nombre || 'Administrador'}</p>
                <p className="text-xs text-purple-200">Super Admin</p>
              </div>
            </div>
          </div>

          {/* Navegación */}
          <nav className="mt-6 pb-32 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-6 py-3 text-left transition-all ${
                    activeTab === item.id
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 border-l-4 border-yellow-400 text-white shadow-lg'
                      : 'text-purple-200 hover:bg-purple-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 font-bold shadow-lg animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Footer del sidebar */}
          <div className="fixed bottom-0 left-0 w-64 p-6 border-t border-purple-700 bg-gradient-to-b from-purple-900 to-indigo-900">
            <div className="bg-purple-800 rounded-lg p-3">
              <p className="text-xs text-purple-200 mb-1">Estado del Sistema</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Operativo</span>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="flex-1 ml-64 p-8 overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;