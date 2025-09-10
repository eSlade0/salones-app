// src/components/profile/ProfileTabs.jsx
import { FaCalendarCheck, FaHistory, FaHeart, FaStar } from "react-icons/fa";

export default function ProfileTabs({ activeTab, setActiveTab }) {
  const tabs = [
    { id: "reservas", label: "Mis Reservas", icon: <FaCalendarCheck /> },
    { id: "historial", label: "Historial", icon: <FaHistory /> },
    { id: "favoritos", label: "Favoritos", icon: <FaHeart /> },
    { id: "resenas", label: "Mis Reseñas", icon: <FaStar /> },
  ];

  return (
    <div className="mb-8">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center py-4 px-1 text-sm font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? "border-b-2 border-emerald-500 text-emerald-600"
                  : "border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}