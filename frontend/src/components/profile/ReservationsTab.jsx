// src/components/profile/ReservationsTab.jsx
import { FaMapMarkerAlt, FaCalendarAlt, FaClock } from "react-icons/fa";

export default function ReservationsTab() {
  // 🚨 Ejemplo hardcodeado, después conectás a tu API
  const reservas = [
    {
      id: 1,
      salon: "Salón Luna",
      fecha: "2025-09-15",
      hora: "18:00 - 23:00",
      direccion: "Av. Libertad 456, Córdoba",
      estado: "Confirmada",
      img: "https://via.placeholder.com/400x250.png?text=Salón+Luna",
    },
    {
      id: 2,
      salon: "Eventos Sol",
      fecha: "2025-10-02",
      hora: "12:00 - 17:00",
      direccion: "Calle San Martín 789, Rosario",
      estado: "Pendiente",
      img: "https://via.placeholder.com/400x250.png?text=Eventos+Sol",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {reservas.map((reserva) => (
        <div
          key={reserva.id}
          className="bg-white rounded-2xl shadow-md border border-emerald-100 overflow-hidden hover:shadow-lg transition-shadow"
        >
          {/* Imagen del salón */}
          <img
            src={reserva.img}
            alt={reserva.salon}
            className="w-full h-48 object-cover"
          />

          {/* Info */}
          <div className="p-4">
            <h3 className="text-lg font-semibold text-emerald-700 mb-2">
              {reserva.salon}
            </h3>

            <div className="space-y-1 text-sm text-gray-600">
              <p className="flex items-center gap-2">
                <FaCalendarAlt className="text-emerald-500" />
                {reserva.fecha}
              </p>
              <p className="flex items-center gap-2">
                <FaClock className="text-emerald-500" />
                {reserva.hora}
              </p>
              <p className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-emerald-500" />
                {reserva.direccion}
              </p>
            </div>

            {/* Estado */}
            <span
              className={`inline-block mt-3 px-3 py-1 text-xs font-medium rounded-full ${
                reserva.estado === "Confirmada"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {reserva.estado}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
