import React, { useState } from "react";
import {
  Shield,
  Users,
  Building2,
  MessageSquare,
  BarChart3,
  FileCheck,
  Settings,
  Home,
  HelpCircle,
  Menu,
  X
} from "lucide-react";

import DashboardAdmin from "./DashboardAdmin";
import UsuariosAdmin from "./UsuariosAdmin";
import SolicitudesAdmin from "./SolicitudesAdmin";
import ModeracionAdmin from "./ModeracionAdmin";

import SalonesAdmin from "./SalonesAdmin";
import EstadisticasAdmin from "./EstadisticasAdmin";
import FAQsAdmin from "./FAQsAdmin";
import ConfiguracionAdmin from "./ConfiguracionAdmin";
import solicitudesApi from "../../api/solicitudesApi";

const AdminDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pendientesCount, setPendientesCount] = useState(0);

  React.useEffect(() => {
    const fetchPendientes = async () => {
      try {
        const stats = await solicitudesApi.obtenerEstadisticas();
        setPendientesCount(parseInt(stats.data?.pendientes) || 0);
      } catch (err) {
        console.error("Error al obtener pendientes:", err);
      }
    };
    fetchPendientes();
    
    // Opcional: podrías establecer un intervalo para actualizar cada X tiempo
    const interval = setInterval(fetchPendientes, 60000); // 1 min
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "usuarios", label: "Usuarios", icon: Users },

    { id: "salones", label: "Salones", icon: Building2 },
    { id: "solicitudes", label: "Solicitudes", icon: FileCheck },
    { id: "moderacion", label: "Moderación", icon: MessageSquare },
    { id: "estadisticas", label: "Estadísticas", icon: BarChart3 },
    { id: "faqs", label: "FAQs", icon: HelpCircle },
    { id: "configuracion", label: "Configuración", icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardAdmin user={user} />;
      case "usuarios":
        return <UsuariosAdmin user={user} />;

      case "salones":
        return <SalonesAdmin user={user} />;
      case "solicitudes":
        return <SolicitudesAdmin user={user} />;
      case "moderacion":
        return <ModeracionAdmin user={user} />;
      case "estadisticas":
        return <EstadisticasAdmin user={user} />;
      case "faqs":
        return <FAQsAdmin user={user} />;
      case "configuracion":
        return <ConfiguracionAdmin user={user} />;
      default:
        return <DashboardAdmin user={user} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar - Solo visible en Desktop ahora */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 fixed top-0 lg:top-16 left-0 bottom-0 shadow-sm z-30 overflow-y-auto">
        {/* Logo */}
        <div className="flex items-center space-x-3 px-6 py-5 border-b border-gray-100">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 text-lg">Eventum Admin</h2>
            <p className="text-xs text-gray-500">Panel de Control</p>
          </div>
        </div>

        {/* Info del admin */}
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center shadow-sm">
              <span className="text-sm font-bold text-white">
                {user?.nombre?.[0]?.toUpperCase() || "A"}
              </span>
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {user?.nombre || "Admin"}
              </p>
              <p className="text-xs text-gray-500">Super Admin</p>
            </div>
          </div>
        </div>

        {/* Navegación Desktop */}
        <nav className="mt-4 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-6 py-3 text-left transition-all relative ${isActive
                  ? "bg-green-50 text-green-700 border-l-4 border-green-500 font-semibold"
                  : "text-gray-600 hover:bg-gray-50 hover:text-green-600"
                  }`}
              >
                <Icon
                  className={`w-5 h-5 mr-3 ${isActive ? "text-green-600" : "text-gray-400"
                    }`}
                />
                {item.label}
                {item.id === 'solicitudes' && pendientesCount > 0 && (
                  <span className="ml-auto bg-yellow-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                    {pendientesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 lg:ml-64 pt-20 px-4 sm:px-6 lg:px-8 pb-10 min-h-screen w-full flex flex-col max-w-full overflow-hidden">

        {/* Navegación Mobile: Scroll Horizontal */}
        <div className="-mx-4 sm:mx-0 lg:hidden overflow-hidden mb-6 bg-white sm:rounded-xl shadow-sm border-b sm:border border-gray-200">
          <div className="overflow-x-auto hide-scrollbar scroll-smooth flex w-full">
            <div className="flex px-4 sm:px-0 w-max min-w-full">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex flex-col items-center justify-center px-4 py-3 min-w-[80px] text-sm font-medium transition-colors whitespace-nowrap border-b-2 relative ${isActive
                      ? "border-green-500 text-green-600 bg-green-50"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    <Icon className={`w-5 h-5 mb-1 ${isActive ? "text-green-600" : "text-gray-400"}`} />
                    {item.label}
                    {item.id === 'solicitudes' && pendientesCount > 0 && (
                      <span className="absolute top-2 right-2 bg-yellow-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">
                        {pendientesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <header className="flex items-center justify-between mb-6 lg:mb-8">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              {menuItems.find((i) => i.id === activeTab)?.label || "Dashboard"}
            </h1>
            <p className="text-gray-500 text-sm hidden sm:block">
              Panel administrativo de Eventum
            </p>
          </div>
        </header>

        <section className="animate-in fade-in duration-500 w-full overflow-x-auto overflow-y-hidden">
          {renderContent()}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
