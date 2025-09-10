// src/components/profile/HistoryTab.jsx
import { FaMapMarkerAlt, FaCalendarAlt } from "react-icons/fa";

export default function HistoryTab() {
  const historial = [
    {
      id: 1,
      salon: "Eventos Premium",
      fecha: "2025-07-20",
      direccion: "Av. Central 123, Mendoza",
      img: "https://via.placeholder.com/400x250.png?text=Eventos+Premium",
    },
    {
      id: 2,
      salon: "Salón Dorado",
      fecha: "2025-05-10",
      direccion: "Ruta 34 km 15, Buenos Aires",
      img: "https://via.placeholder.com/400x250.png?text=Salón+Dorado",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {historial.map((evento) => (
        <div
          key={evento.id}
          className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow"
        >
          <img
            src={evento.img}
            alt={evento.salon}
            className="w-full h-48 object-cover"
          />
          <div className="p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {evento.salon}
            </h3>
            <p className="flex items-center gap-2 text-sm text-gray-600">
              <FaCalendarAlt className="text-gray-500" />
              {evento.fecha}
            </p>
            <p className="flex items-center gap-2 text-sm text-gray-600">
              <FaMapMarkerAlt className="text-gray-500" />
              {evento.direccion}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
