import React from 'react';
import { Calendar, History, Heart, Star } from 'lucide-react';

const ProfileTabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'reservas', label: 'Mis Reservas', icon: Calendar },
    { id: 'historial', label: 'Historial', icon: History },
    { id: 'favoritos', label: 'Favoritos', icon: Heart },
    { id: 'resenas', label: 'Mis Reseñas', icon: Star }
  ];

  return (
    <div className="border-b border-gray-200">
      <nav className="flex space-x-8 px-6">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
              activeTab === id
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="font-medium">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default ProfileTabs;