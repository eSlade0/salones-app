import {
  FaStar,
  FaRegStar,
  FaUtensils,
  FaMusic,
  FaCar,
  FaWifi,
  FaGift,
  FaCheckCircle,
  FaCamera,
  FaPaintBrush,
  FaParking,
  FaSnowflake,
  FaLightbulb,
  FaVolumeUp
} from "react-icons/fa";
import { Link } from "react-router-dom";
import FavoritoButton from "./FavoritoButton";

const SalonCard = ({ salon, small, showFavoriteButton = true }) => {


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


  // Obtener precio desde precio_base
  const precio = salon.precio_base || salon.precio || 0;

  // Lógica de servicios dinámicos
  let serviciosReales = [];
  if (Array.isArray(salon.servicios_nombres)) {
    serviciosReales = salon.servicios_nombres;
  } else if (salon.servicios && Array.isArray(salon.servicios.incluidos)) {
    serviciosReales = salon.servicios.incluidos.map(s => s.nombre);
  } else if (Array.isArray(salon.servicios)) {
    serviciosReales = salon.servicios.map(s => typeof s === 'string' ? s : s.nombre);
  }

  // Incluir estacionamiento si está como booleano/propiedad directa
  if (salon.tiene_estacionamiento && !serviciosReales.some(s => s?.toLowerCase().includes('estacionamiento'))) {
    serviciosReales.push("Estacionamiento");
  }

  // Filtrar posibles nulos
  serviciosReales = serviciosReales.filter(Boolean);

  const getIconForService = (name) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('cater') || lowerName.includes('comida') || lowerName.includes('gastronom') || lowerName.includes('vajilla') || lowerName.includes('menu')) return FaUtensils;
    if (lowerName.includes('sonido') || lowerName.includes('audi') || lowerName.includes('dj') || lowerName.includes('musica')) return FaMusic;
    if (lowerName.includes('wifi') || lowerName.includes('internet')) return FaWifi;
    if (lowerName.includes('estacionamiento') || lowerName.includes('parking') || lowerName.includes('cochera')) return FaParking;
    if (lowerName.includes('decor')) return FaGift;
    if (lowerName.includes('fotograf') || lowerName.includes('video') || lowerName.includes('camara')) return FaCamera;
    if (lowerName.includes('climatiz') || lowerName.includes('acondicionado') || lowerName.includes('frio') || lowerName.includes('calefac.ice') || lowerName.includes('calefac')) return FaSnowflake;
    if (lowerName.includes('ilumin') || lowerName.includes('luces') || lowerName.includes('pantalla')) return FaLightbulb;
    if (lowerName.includes('animac') || lowerName.includes('show')) return FaVolumeUp;
    return null;
  };

  const MAX_SERVICES = 4;
  
  // Filtrar solo servicios con íconos válidos y evitar íconos duplicados
  const serviciosMostrables = [];
  const iconSet = new Set();
  
  for (const servicio of serviciosReales) {
    const Icon = getIconForService(servicio);
    if (Icon && !iconSet.has(Icon)) {
      iconSet.add(Icon);
      serviciosMostrables.push({ nombre: servicio, Icon });
    }
  }

  const serviciosMostrar = serviciosMostrables.slice(0, MAX_SERVICES);
  const serviciosExtra = serviciosReales.length - serviciosMostrar.length;

  return (
    <div
      className={`relative bg-white rounded-xl shadow-lg hover:shadow-xl transition flex flex-col h-full
        ${small ? "h-auto" : ""}`}
    >
      {/* Badge de descuento (Ribbon 3D) */}
      {salon.tiene_descuentos && (
        <div className={`absolute -right-2 z-20 ${small ? "top-2" : "top-4"}`}>
          <div className={`bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold shadow-[0_2px_8px_rgba(0,0,0,0.25)] flex items-center rounded-l-md border-y border-l border-emerald-400/30 ${small ? "text-[9px] px-2 py-1 gap-1" : "text-[11px] px-2.5 py-1.5 gap-1.5"}`}>
            <svg className={`${small ? "w-2.5 h-2.5" : "w-3.5 h-3.5"} text-white`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span className="tracking-widest">% OFF</span>
          </div>
          <div className="absolute right-0 top-full">
            <div className={`w-0 h-0 border-r-transparent ${small ? "border-t-[4px] border-t-emerald-900 border-r-[6px]" : "border-t-[6px] border-t-emerald-900 border-r-[8px]"}`}></div>
          </div>
        </div>
      )}

      {/* Imagen */}
      <div className={`relative w-full overflow-hidden rounded-t-xl shrink-0 ${small ? "h-28" : "h-48"}`}>
        <img
          src={imagenPrincipal}
          alt={salon.nombre}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Si la imagen falla, usar un placeholder
            e.target.src = 'https://picsum.photos/400/250?random=1';
          }}
        />

        {/* Botón de favoritos */}
        {showFavoriteButton && !small && (
          <div className="absolute top-2 left-2 z-10">
            <FavoritoButton salonId={salon.id} />
          </div>
        )}

      </div>

      {/* Contenido */}
      <div className={`p-4 flex flex-col flex-grow ${small ? "text-sm" : "p-5 text-base"}`}>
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
        {!small && serviciosReales.length > 0 && (
          <div className="flex items-center gap-2 mt-3">
            {serviciosMostrar.map((item, index) => {
              const { Icon, nombre } = item;
              return (
                <div 
                  key={index} 
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 hover:scale-110 transition-transform cursor-help"
                  title={nombre}
                >
                  <Icon size={14} />
                </div>
              );
            })}
            {serviciosExtra > 0 && (
              <div 
                className="flex items-center justify-center px-2 h-8 rounded-full bg-gray-50 text-gray-500 border border-gray-200 text-xs font-semibold cursor-help" 
                title={`+${serviciosExtra} servicios más que no se muestran aquí`}
              >
                +{serviciosExtra}
              </div>
            )}
          </div>
        )}

        {/* Precio */}
        <p className={`mt-2 font-bold text-emerald-600 ${small ? "text-sm" : "text-lg"}`}>
          Desde ${precio.toLocaleString("es-AR")}
        </p>
        <p className={`${small ? "text-xs" : "text-sm"} text-gray-500`}>
          Hasta {salon.capacidad} personas
        </p>

        {/* Botón Ver más */}
        <div className="mt-auto pt-3">
          <Link
            to={`/salones/${salon.id}`}
            className={`block text-center w-full bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition
              ${small ? "text-xs py-1" : "py-2 text-sm"}`}
          >
            Ver más
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SalonCard;