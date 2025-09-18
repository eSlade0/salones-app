import React, { useState, useContext } from 'react';
import { History, Heart, Star } from 'lucide-react';

// Importar tus componentes existentes
import Header from '../components/Header';
import { AuthContext } from '../contexts/AuthContext';

// Componentes específicos del perfil
import WelcomeSection from '../components/profile/WelcomeSection';
import ProfileStatsCards from '../components/profile/ProfileStatsCards';
import ProfileTabs from '../components/profile/ProfileTabs';
import EmptyState from '../components/profile/EmptyState';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('reservas');
  
  // Obtener usuario del contexto
  const { user } = useContext(AuthContext); // Ajusta según tu implementación
  
  // Por ahora datos simulados para las estadísticas
  const mockStats = {
    reservasActivas: 0,
    eventosRealizados: 0,
    favoritos: 0,
    resenasHechas: 0
  };

  const renderTabContent = () => {
    switch (activeTab) {
        case 'reservas':
        return (
          <EmptyState 
            icon={History}
            title="Aún no tienes reservas"
            description="Cuando realices tu primera reserva, aparecerá aquí."
          />
        );
      case 'historial':
        return (
          <EmptyState 
            icon={History}
            title="Historial de Reservas"
            description="Aquí encontrarás todas tus reservas pasadas."
          />
        );
      case 'favoritos':
        return (
          <EmptyState 
            icon={Heart}
            title="Tus Favoritos"
            description="Los salones que guardes como favoritos aparecerán aquí."
          />
        );
      case 'resenas':
        return (
          <EmptyState 
            icon={Star}
            title="Mis Reseñas"
            description="Las reseñas que escribas sobre los salones aparecerán aquí."
          />
        );
      default:
        return null;
    }
  };

  // Si no hay usuario, redirigir o mostrar mensaje
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="pt-16"> {/* Offset para el header fijo */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Acceso restringido
              </h1>
              <p className="text-gray-600">
                Necesitas estar logueado para ver tu perfil.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="pt-16"> {/* Offset para el header fijo */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <WelcomeSection userName={user.nombre || 'Usuario'} />
          
          <ProfileStatsCards stats={mockStats} />
          
          <div className="bg-white rounded-lg shadow-sm border border-emerald-100 hover:shadow-lg transition-all duration-200">
            <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="p-6">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;