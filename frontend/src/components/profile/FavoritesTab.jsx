// src/components/profile/FavoritesTab.jsx
import { FaHeart, FaMapMarkerAlt } from "react-icons/fa";

export default function FavoritesTab() {
  const favoritos = [
    {
      id: 1,
      salon: "Eventos Modernos",
      direccion: "Calle Arteaga 432, Córdoba",
      img: "https://via.placeholder.com/400x250.png?text=Eventos+Modernos",
    },
    {
      id: 2,
      salon: "Salón Estrella",
      direccion: "Av. Siempreviva 742, Tucumán",
      img: "https://via.placeholder.com/400x250.png?text=Salón+Estrella",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {favoritos.map((fav) => (
        <div
          key={fav.id}
          className="bg-white rounded-2xl shadow-md border border-pink-100 overflow-hidden hover:shadow-lg transition-shadow"
        >
          <img
            src={fav.img}
            alt={fav.salon}
            className="w-full h-48 object-cover"
          />
          <div className="p-4">
            <h3 className="text-lg font-semibold text-pink-600 mb-2">
              {fav.salon}
            </h3>
            <p className="flex items-center gap-2 text-sm text-gray-600">
              <FaMapMarkerAlt className="text-pink-500" />
              {fav.direccion}
            </p>
            <button className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium hover:bg-pink-200 transition">
              <FaHeart /> Quitar de favoritos
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
