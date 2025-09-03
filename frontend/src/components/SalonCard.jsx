import {
  FaStar,
  FaRegStar,
  FaUtensils,
  FaMusic,
  FaCar,
  FaWifi,
  FaGift,
} from "react-icons/fa";

const SalonCard = ({ salon }) => {
    
    const servicios = ["Catering", "Sonido", "WiFi", "Estacionamiento"];

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition">
      {/* Imagen */}
      <div className="relative">
        <img
          src={salon.imagen}
          alt={salon.nombre}
          className="w-full h-48 object-cover"
        />
        <span
          className={`absolute top-3 right-3 px-3 py-1 text-xs font-medium rounded-full ${
            salon.disponible
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-600"
          }`}
        >
          {salon.disponible ? "Disponible" : "No disponible"}
        </span>
      </div>

      {/* Contenido */}
      <div className="p-5">
        <h2 className="text-lg font-semibold text-gray-800">{salon.nombre}</h2>
        <p className="text-sm text-gray-500">{salon.ubicacion}</p>

        {/* Estrellas */}
        <div className="flex items-center gap-1 mt-2 text-yellow-400">
          {[...Array(5)].map((_, i) =>
            i < Math.floor(salon.rating) ? (
              <FaStar key={i} />
            ) : (
              <FaRegStar key={i} className="text-gray-300" />
            )
          )}
          <span className="text-sm text-gray-500 ml-1">({salon.rating})</span>
        </div>

        {/* Servicios incluidos */}
        <div className="flex items-center gap-3 mt-3 text-gray-600 text-lg">
        {servicios.includes("Catering") && <FaUtensils title="Catering" />}
        {servicios.includes("Sonido") && <FaMusic title="Sonido" />}
        {servicios.includes("Decoracion") && <FaGift title="Decoración" />}
        {servicios.includes("Estacionamiento") && <FaCar title="Estacionamiento" />}
        {servicios.includes("WiFi") && <FaWifi title="WiFi" />}
      </div>

        {/* Precio */}
        <p className="text-lg font-bold text-emerald-600 mt-3">
          ${salon.precio.toLocaleString("es-AR")}
        </p>
        <p className="text-sm text-gray-500">Hasta {salon.capacidad} personas</p>

        {/* Botón */}
        <button className="mt-4 w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition">
          Ver más
        </button>
      </div>
    </div>
  );
};

export default SalonCard;
