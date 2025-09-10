import { useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import ProfileTabs from "../components/profile/ProfileTabs";
import ReservationsTab from "../components/profile/ReservationsTab";
import HistoryTab from "../components/profile/HistoryTab";
import FavoritesTab from "../components/profile/FavoritesTab";
import ReviewsTab from "../components/profile/ReviewsTab";
import { FaCalendarCheck, FaHistory, FaHeart, FaStar } from "react-icons/fa";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("reservas");
  const { user } = useContext(AuthContext);

  // Datos de ejemplo para las estadísticas
  const userStats = {
    reservasActivas: 3,
    eventosRealizados: 12,
    favoritos: 8,
    reseñasHechas: 5
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Debes iniciar sesión para ver tu perfil.</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-emerald-50 via-white to-green-50 min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section con estética original */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full -ml-24 -mb-24"></div>
            
            <div className="relative z-10">
              <h1 className="text-3xl font-bold mb-2">¡Hola, {user.nombre}! 👋</h1>
              <p className="text-emerald-100 mb-6">Bienvenido! a tu panel personal. Aquí puedes gestionar todas tus reservas y eventos.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
                  <div className="flex items-center">
                    <FaCalendarCheck className="text-2xl mr-3" />
                    <div>
                      <p className="text-2xl font-bold">{userStats.reservasActivas}</p>
                      <p className="text-sm text-emerald-100">Reservas Activas</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
                  <div className="flex items-center">
                    <FaHistory className="text-2xl mr-3" />
                    <div>
                      <p className="text-2xl font-bold">{userStats.eventosRealizados}</p>
                      <p className="text-sm text-emerald-100">Eventos Realizados</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
                  <div className="flex items-center">
                    <FaHeart className="text-2xl mr-3" />
                    <div>
                      <p className="text-2xl font-bold">{userStats.favoritos}</p>
                      <p className="text-sm text-emerald-100">Favoritos</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
                  <div className="flex items-center">
                    <FaStar className="text-2xl mr-3" />
                    <div>
                      <p className="text-2xl font-bold">{userStats.reseñasHechas}</p>
                      <p className="text-sm text-emerald-100">Reseñas Hechas</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Contenido dinámico */}
        <div className="mt-6">
          {activeTab === "reservas" && <ReservationsTab />}
          {activeTab === "historial" && <HistoryTab />}
          {activeTab === "favoritos" && <FavoritesTab />}
          {activeTab === "resenas" && <ReviewsTab />}
        </div>
      </div>
    </div>
  );
}