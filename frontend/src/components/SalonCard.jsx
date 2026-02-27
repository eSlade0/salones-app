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
import FavoritoButton from "./FavoritoButton";

const SalonCard = ({ salon, small, showFavoriteButton = true }) => {
  const servicios = ["Catering", "Sonido", "WiFi", "Estacionamiento"];

  // Obtener la primera imagen - adaptado para salon.fotos
  let imagenPrincipal = 'https://picsum.photos/400/250?random=1'; // default

  if (salon.fotos && salon.fotos.length > 0) {
    // Buscar la foto principal primero
    const fotoPrincipal = salon.fotos.find(foto => foto.es_principal);
    const fotoAUsar = fotoPrincipal || salon.fotos[0]; // usar la primera si no hay principal

    // Verificar si la URL ya es completa o solo es el nombre del archivo
    if (fotoAUsar.url.startsWith('http')) {
      // Ya es una URL completa
      imagenPrincipal = fotoAUsar.url;
    } else {
      // Es solo el nombre del archivo, construir URL completa
      imagenPrincipal = `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}${fotoAUsar.url}`;
    }
  } else if (salon.imagen) {
    // Usar el campo imagen si existe (desde useSalones)
    imagenPrincipal = salon.imagen;
  }

  // Calcular rating desde calificacion_promedio (si existe)
  const rating = salon.calificacion_promedio || salon.rating || 0;
  const totalResenas = salon.total_resenas || 0;

  // Determinar disponibilidad (por defecto true si no existe el campo)
  const disponible = salon.disponible !== undefined ? salon.disponible : true;

  // Obtener precio desde precio_base
  const precio = salon.precio_base || salon.precio || 0;

  return (
    <div
      className={`bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition
        ${small ? "h-auto" : ""}`}
    >
      {/* Imagen */}
      <div className={`relative ${small ? "h-28" : "h-48"}`}>
        <img
          src={imagenPrincipal}
          alt={salon.nombre}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Si la imagen falla, usar un placeholder
            e.target.src = 'https://picsum.photos/400/250?random=1';
          }}
        />

        {/* Badge de descuento */}
        {salon.descuento_activo && salon.descuento_porcentaje > 0 && !small && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg z-10 animate-pulse">
            -{salon.descuento_porcentaje}% OFF
          </span>
        )}

        {/* Botón de favoritos */}
        {showFavoriteButton && !small && (
          <div className={`absolute ${salon.descuento_activo ? 'top-10' : 'top-2'} left-2 z-10`}>
            <FavoritoButton salonId={salon.id} />
          </div>
        )}

        <span
          className={`absolute top-2 right-2 px-2 py-0.5 text-xs font-medium rounded-full ${disponible
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-600"
            }`}
        >
          {disponible ? "Disponible" : "No disponible"}
        </span>
      </div>

      {/* Contenido */}
      <div className={`p-4 ${small ? "text-sm" : "p-5 text-base"}`}>
        <h2 className={`${small ? "text-base" : "text-lg"} font-semibold text-gray-800`}>
          {salon.nombre}
        </h2>
        <p className={`${small ? "text-xs" : "text-sm"} text-gray-500`}>
          {salon.localidad || salon.ubicacion || salon.direccion}
        </p>

        {/* Estrellas */}
        <div className={`flex items-center gap-1 mt-1 ${small ? "text-sm" : "mt-2"}`}>
          {[...Array(5)].map((_, i) =>
            i < Math.floor(rating) ? (
              <FaStar key={i} className="text-yellow-400" />
            ) : (
              <FaRegStar key={i} className="text-gray-300" />
            )
          )}
          <span className={`ml-1 text-gray-500 ${small ? "text-xs" : "text-sm"}`}>
            ({totalResenas > 0 ? `${rating.toFixed(1)}` : '0'})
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
        {salon.descuento_activo && salon.descuento_porcentaje > 0 ? (
          <div className={`mt-2 ${small ? "text-sm" : "text-lg"}`}>
            <span className="text-gray-400 line-through text-sm mr-2">
              ${precio.toLocaleString("es-AR")}
            </span>
            <span className="font-bold text-orange-600">
              ${Math.round(precio - (precio * salon.descuento_porcentaje / 100)).toLocaleString("es-AR")}
            </span>
          </div>
        ) : (
          <p className={`mt-2 font-bold text-emerald-600 ${small ? "text-sm" : "text-lg"}`}>
            ${precio.toLocaleString("es-AR")}
          </p>
        )}
        <p className={`${small ? "text-xs" : "text-sm"} text-gray-500`}>
          Hasta {salon.capacidad} personas
        </p>

        {/* Botón Ver más */}
        <Link
          to={`/salones/${salon.id}`}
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