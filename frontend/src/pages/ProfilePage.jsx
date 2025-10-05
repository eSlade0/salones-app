import React, { useState, useContext } from 'react';
import { History, Heart, Star } from 'lucide-react';
import Header from '../components/Header';
import { AuthContext } from '../contexts/AuthContext';
import { useReservas } from '../hooks/useReservas';
import { useFavoritos } from '../hooks/useFavoritos';

// Componentes del perfil de cliente
import WelcomeSection from '../components/profile/WelcomeSection';
import ProfileStatsCards from '../components/profile/ProfileStatsCards';
import ProfileTabs from '../components/profile/ProfileTabs';
import EmptyState from '../components/profile/EmptyState';
import ReservationsTab from '../components/profile/ReservationsTab';
import FavoritosTab from '../components/profile/FavoritosTab';

// Panel de propietario
import OwnerDashboard from '../components/owner/OwnerDashboard';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('reservas');
  const { user } = useContext(AuthContext);
  
  // Hooks para obtener las reservas y favoritos del cliente
  const { reservas, loading: loadingReservas, getEstadisticas } = useReservas();
  const { favoritos, loading: loadingFavoritos } = useFavoritos();
  
  // Si no hay usuario, mostrar mensaje de acceso restringido
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="pt-16">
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
  
  // Si es propietario (rol 2), mostrar panel de propietario
  if (user.rol === 2) {
    return <OwnerDashboard user={user} />;
  }
  
  // Obtener estadísticas de las reservas
  const estadisticas = getEstadisticas();
  
  // Stats para las tarjetas
  const stats = {
    reservasActivas: estadisticas.pendientes + estadisticas.confirmadas,
    eventosRealizados: estadisticas.completadas,
    favoritos: favoritos.length,
    resenasHechas: 0 // Por implementar
  };
  
  const renderTabContent = () => {
    switch (activeTab) {
      case 'reservas':
        if (loadingReservas) {
          return (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            </div>
          );
        }
        
        if (reservas.length === 0) {
          return (
            <EmptyState
              icon={History}
              title="Aún no tienes reservas"
              description="Cuando realices tu primera reserva, aparecerá aquí."
            />
          );
        }
        
        return <ReservationsTab reservas={reservas} />;
        
      case 'historial':
        const reservasCompletadas = reservas.filter(r => 
          r.estado === 'completada' || r.estado === 'cancelada'
        );
        
        if (loadingReservas) {
          return (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            </div>
          );
        }
        
        if (reservasCompletadas.length === 0) {
          return (
            <EmptyState
              icon={History}
              title="Historial de Reservas"
              description="Aquí encontrarás todas tus reservas pasadas."
            />
          );
        }
        
        return <ReservationsTab reservas={reservasCompletadas} />;
        
      case 'favoritos':
        return <FavoritosTab />;
        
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
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <WelcomeSection userName={user.nombre || 'Usuario'} />
         
          <ProfileStatsCards stats={stats} />
         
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