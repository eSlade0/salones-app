import {
  FaStar,
  FaRegStar,
  FaUtensils,
  FaMusic,
  FaCar,
  FaWifi,
  FaGift,
} from "react-icons/fa";
import { Link } from "react-router-dom";

const SalonCard = ({ salon, small }) => {
  const servicios = ["Catering", "Sonido", "WiFi", "Estacionamiento"];

  return (
    <div
      className={`bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition
        ${small ? "h-auto" : ""}`}
    >
      {/* Imagen */}
      <div className={`relative ${small ? "h-28" : "h-48"}`}>
        <img
          src={salon.imagen}
          alt={salon.nombre}
          className="w-full h-full object-cover"
        />
        <span
          className={`absolute top-2 right-2 px-2 py-0.5 text-xs font-medium rounded-full ${
            salon.disponible
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-600"
          }`}
        >
          {salon.disponible ? "Disponible" : "No disponible"}
        </span>
      </div>

      {/* Contenido */}
      <div className={`p-4 ${small ? "text-sm" : "p-5 text-base"}`}>
        <h2 className={`${small ? "text-base" : "text-lg"} font-semibold text-gray-800`}>
          {salon.nombre}
        </h2>
        <p className={`${small ? "text-xs" : "text-sm"} text-gray-500`}>{salon.ubicacion}</p>

        {/* Estrellas */}
        <div className={`flex items-center gap-1 mt-1 ${small ? "text-sm" : "mt-2 text-yellow-400"}`}>
          {[...Array(5)].map((_, i) =>
            i < Math.floor(salon.rating) ? (
              <FaStar key={i} className={small ? "text-yellow-400" : ""} />
            ) : (
              <FaRegStar key={i} className="text-gray-300" />
            )
          )}
          <span className={`ml-1 text-gray-500 ${small ? "text-xs" : "text-sm"}`}>
            ({salon.rating})
          </span>
        </div>

        {/* Servicios */}
        {!small && (
          <div className="flex items-center gap-3 mt-3 text-gray-600 text-lg">
            {servicios.includes("Catering") && <FaUtensils title="Catering" />}
            {servicios.includes("Sonido") && <FaMusic title="Sonido" />}
            {servicios.includes("Decoracion") && <FaGift title="Decoración" />}
            {servicios.includes("Estacionamiento") && <FaCar title="Estacionamiento" />}
            {servicios.includes("WiFi") && <FaWifi title="WiFi" />}
          </div>
        )}

        {/* Precio */}
        <p className={`mt-2 font-bold text-emerald-600 ${small ? "text-sm" : "text-lg"}`}>
          ${salon.precio.toLocaleString("es-AR")}
        </p>
        <p className={`${small ? "text-xs" : "text-sm"} text-gray-500`}>
          Hasta {salon.capacidad} personas
        </p>

        {/* Botón Ver más */}
        <Link
          to={`/salon/${salon.id}`}
          className={`mt-3 block text-center w-full bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition
            ${small ? "text-xs py-1" : "py-2 text-sm"}`}
        >
          Ver más
        </Link>
      </div>
    </div>
  );
};

export default SalonCard;
