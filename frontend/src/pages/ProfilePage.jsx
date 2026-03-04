import React, { useState, useContext } from 'react';
import { History, Heart, Star, Building2, User, ArrowLeftRight } from 'lucide-react';
import Header from '../components/Header';
import { AuthContext } from '../contexts/AuthContext';
import { useReservas } from '../hooks/useReservas';
import { useFavoritos } from '../hooks/useFavoritos';
import { useMisResenas } from '../hooks/useResenas';

// Componentes del perfil de cliente
import WelcomeSection from '../components/profile/WelcomeSection';
import ProfileStatsCards from '../components/profile/ProfileStatsCards';
import ProfileTabs from '../components/profile/ProfileTabs';
import EmptyState from '../components/profile/EmptyState';
import ReservationsTab from '../components/profile/ReservationsTab';
import FavoritosTab from '../components/profile/FavoritosTab';
import MisResenasTab from '../components/profile/MisResenasTab';

// Panel de propietario
import OwnerDashboard from '../components/owner/OwnerDashboard';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('reservas');
  const { user } = useContext(AuthContext);
  const [vistaActual, setVistaActual] = useState('propietario'); // 'propietario' | 'cliente'

  // Hooks para obtener las reservas y favoritos del cliente
  const { reservas, loading: loadingReservas, getEstadisticas } = useReservas();
  const { favoritos, loading: loadingFavoritos } = useFavoritos();
  const { misResenas } = useMisResenas();

  // Si no hay usuario, mostrar mensaje de acceso restringido
  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Acceso restringido
        </h1>
        <p className="text-gray-600">
          Necesitas estar logueado para ver tu perfil.
        </p>
      </div>
    );
  }

  const esPropietario = user.rol === 2;

  // Si es propietario y está en vista propietario, mostrar panel de propietario
  if (esPropietario && vistaActual === 'propietario') {
    return (
      <>
        {/* Botón flotante para cambiar a perfil de cliente */}
        <button
          onClick={() => setVistaActual('cliente')}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          title="Cambiar a perfil de cliente"
        >
          <ArrowLeftRight className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
          <span className="text-sm font-medium">Modo Cliente</span>
        </button>
        <OwnerDashboard user={user} />
      </>
    );
  }

  // Obtener estadísticas de las reservas
  const estadisticas = getEstadisticas();

  // Stats para las tarjetas
  const stats = {
    reservasActivas: estadisticas.pendientes + estadisticas.confirmadas,
    eventosRealizados: estadisticas.completadas,
    favoritos: favoritos.length,
    resenasHechas: misResenas ? misResenas.length : 0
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
        return <MisResenasTab />;

      default:
        return null;
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner para propietarios en modo cliente */}
        {esPropietario && (
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-blue-900">Estás en modo cliente</p>
                <p className="text-sm text-blue-600">Podés ver tus reservas, favoritos y reservar salones como cualquier usuario</p>
              </div>
            </div>
            <button
              onClick={() => setVistaActual('propietario')}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <Building2 className="w-4 h-4" />
              Volver al Panel
            </button>
          </div>
        )}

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
  );
};

export default ProfilePage;