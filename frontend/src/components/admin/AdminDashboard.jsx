import React, { useState } from "react";
import {
  Shield,
  Users,
  Building2,
  MessageSquare,
  BarChart3,
  FileCheck,
  Settings,
  UserCheck,
  Home,
} from "lucide-react";

import DashboardAdmin from "./DashboardAdmin";
import UsuariosAdmin from "./UsuariosAdmin";
import SolicitudesAdmin from "./SolicitudesAdmin";
import ModeracionAdmin from "./ModeracionAdmin";
import PropietariosAdmin from "./PropietariosAdmin";
import SalonesAdmin from "./SalonesAdmin";
import EstadisticasAdmin from "./EstadisticasAdmin";
import ConfiguracionAdmin from "./ConfiguracionAdmin";

const AdminDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState("dashboard");

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "usuarios", label: "Usuarios", icon: Users },
    { id: "propietarios", label: "Propietarios", icon: UserCheck },
    { id: "salones", label: "Salones", icon: Building2 },
    { id: "solicitudes", label: "Solicitudes", icon: FileCheck },
    { id: "moderacion", label: "Moderación", icon: MessageSquare },
    { id: "estadisticas", label: "Estadísticas", icon: BarChart3 },
    { id: "configuracion", label: "Configuración", icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardAdmin user={user} />;
      case "usuarios":
        return <UsuariosAdmin user={user} />;
      case "propietarios":
        return <PropietariosAdmin user={user} />;
      case "salones":
        return <SalonesAdmin user={user} />;
      case "solicitudes":
        return <SolicitudesAdmin user={user} />;
      case "moderacion":
        return <ModeracionAdmin user={user} />;
      case "estadisticas":
        return <EstadisticasAdmin user={user} />;
      case "configuracion":
        return <ConfiguracionAdmin user={user} />;
      default:
        return <DashboardAdmin user={user} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed top-16 left-0 bottom-0 shadow-sm">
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

        {/* Navegación */}
        <nav className="mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-6 py-3 text-left transition-all relative ${
                  isActive
                    ? "bg-green-50 text-green-700 border-l-4 border-green-500 font-semibold"
                    : "text-gray-600 hover:bg-gray-50 hover:text-green-600"
                }`}
              >
                <Icon
                  className={`w-5 h-5 mr-3 ${
                    isActive ? "text-green-600" : "text-gray-400"
                  }`}
                />
                {item.label}
                {/* Badge para solicitudes pendientes */}
                {item.id === 'solicitudes' && (
                  <span className="ml-auto bg-yellow-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                    !
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 ml-64 pt-24 px-8 pb-10">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {menuItems.find((i) => i.id === activeTab)?.label || "Dashboard"}
            </h1>
            <p className="text-gray-500 text-sm">
              Panel administrativo de Eventum
            </p>
          </div>
        </header>

        <section>{renderContent()}</section>
      </main>
    </div>
  );
};

export default AdminDashboard;
