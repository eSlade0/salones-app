// src/components/profile/ReviewsTab.jsx
import { FaStar } from "react-icons/fa";

export default function ReviewsTab() {
  const reseñas = [
    {
      id: 1,
      salon: "Salón Aurora",
      comentario: "Muy buena atención y el lugar estaba impecable.",
      rating: 5,
      fecha: "2025-08-01",
    },
    {
      id: 2,
      salon: "Eventos Rivera",
      comentario: "El salón es amplio, aunque el estacionamiento es limitado.",
      rating: 3,
      fecha: "2025-06-22",
    },
  ];

  return (
    <div className="space-y-6">
      {reseñas.map((resena) => (
        <div
          key={resena.id}
          className="bg-white rounded-2xl shadow-md border border-emerald-100 p-4"
        >
          <h3 className="text-lg font-semibold text-emerald-700 mb-1">
            {resena.salon}
          </h3>
          <div className="flex items-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <FaStar
                key={i}
                className={`${
                  i < resena.rating ? "text-yellow-400" : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-700">{resena.comentario}</p>
          <span className="block mt-2 text-xs text-gray-500">
            {resena.fecha}
          </span>
        </div>
      ))}
    </div>
  );
}
