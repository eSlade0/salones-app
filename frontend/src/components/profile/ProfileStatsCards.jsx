import React from 'react';
import { Calendar, Heart, Star } from 'lucide-react';

const ProfileStatsCards = ({ stats }) => {
  const statsData = [
    {
      icon: Calendar,
      bgColor: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      label: 'Reservas Activas',
      value: stats.reservasActivas || 0
    },
    {
      icon: () => (
        <div className="w-6 h-6 bg-emerald-700 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </div>
      ),
      bgColor: 'bg-emerald-100',
      iconColor: '',
      label: 'Eventos Realizados',
      value: stats.eventosRealizados || 0
    },
    {
      icon: Heart,
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      label: 'Favoritos',
      value: stats.favoritos || 0
    },
    {
      icon: Star,
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-700',
      label: 'Reseñas Hechas',
      value: stats.resenasHechas || 0
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {statsData.map((stat, index) => {
        const IconComponent = stat.icon;
        return (
          <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-emerald-100 hover:shadow-lg hover:border-emerald-200 transition-all duration-200">
            <div className="flex items-center space-x-3">
              <div className={`p-2 ${stat.bgColor} rounded-lg`}>
                <IconComponent className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-emerald-800">{stat.value}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProfileStatsCards;