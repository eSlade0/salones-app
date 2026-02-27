import { useRef } from "react";
import { FaStar, FaUserFriends, FaHeart, FaSpinner } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useSalonesDestacados } from "../hooks/useSalonesDestacados";
import { useFavoritos } from "../hooks/useFavoritos";

// Helper para obtener URL completa de imagen (igual que en SalonCard)
const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) {
    return url;
  } else {
    return `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}${url}`;
  }
};

export default function SalonesCarousel() {
  const scrollRef = useRef(null);
  const navigate = useNavigate();
  const { salones, loading, error } = useSalonesDestacados(8);
  const { favoritos, toggleFavorito } = useFavoritos();

  const scroll = (direction) => {
    if (direction === "left") {
      scrollRef.current.scrollBy({ left: -300, behavior: "smooth" });
    } else {
      scrollRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  const handleVerDetalles = (id) => {
    navigate(`/salones/${id}`);
  };

  const isFavorito = (salonId) => {
    return favoritos.some(fav => fav.salon_id === salonId);
  };

  // Colores para gradientes si no hay imagen
  const coloresGradiente = [
    "from-yellow-400 to-orange-500",
    "from-pink-500 to-purple-500",
    "from-green-400 to-lime-500",
    "from-blue-400 to-indigo-500",
    "from-rose-400 to-pink-500",
    "from-teal-400 to-cyan-500",
    "from-red-400 to-yellow-500",
    "from-purple-500 to-fuchsia-500",
  ];

  if (loading) {
    return (
      <section className="w-full py-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-800">Salones Destacados</h2>
          <p className="text-gray-600 mt-2">Descubrí los mejores lugares para tus eventos</p>
          <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-emerald-600" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="w-full py-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-800">Salones Destacados</h2>
          <p className="text-red-600 mt-4">Error al cargar los salones: {error}</p>
        </div>
      </section>
    );
  }

  if (salones.length === 0) {
    return (
      <section className="w-full py-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-800">Salones Destacados</h2>
          <p className="text-gray-600 mt-4">No hay salones disponibles en este momento</p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-12 bg-gray-50">
      {/* Título */}
      <div className="max-w-6xl mx-auto px-6 text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">Salones Destacados</h2>
        <p className="text-gray-600 mt-2">
          Descubrí los mejores lugares para tus eventos
        </p>
      </div>

      {/* Carrusel */}
      <div className="relative">
        <div
          ref={scrollRef}
          className="flex overflow-x-auto space-x-4 scrollbar-hide px-10"
        >
          {salones.map((salon, index) => {
            const fotoObj = salon.fotos?.find(f => f.es_principal) || salon.fotos?.[0];
            const fotoPrincipal = fotoObj ? getImageUrl(fotoObj.url) : null;
            const colorGradiente = coloresGradiente[index % coloresGradiente.length];

            return (
              <div
                key={salon.id}
                className="relative min-w-[260px] max-w-xs bg-white rounded-2xl shadow-lg hover:shadow-xl transition cursor-pointer"
                onClick={() => handleVerDetalles(salon.id)}
              >
                {/* Imagen con gradiente o foto */}
                <div className="relative h-36 rounded-t-2xl overflow-hidden">
                  {fotoPrincipal ? (
                    <>
                      <img
                        src={fotoPrincipal}
                        alt={salon.nombre}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error('Error cargando imagen:', fotoPrincipal);
                          e.target.style.display = 'none';
                          if (e.target.nextElementSibling) {
                            e.target.nextElementSibling.style.display = 'flex';
                          }
                        }}
                      />
                      <div
                        className={`hidden h-full bg-gradient-to-r ${colorGradiente} items-center justify-center text-white font-bold text-4xl`}
                      >
                        {salon.nombre.substring(0, 1).toUpperCase()}
                      </div>
                    </>
                  ) : (
                    <div
                      className={`flex h-full bg-gradient-to-r ${colorGradiente} items-center justify-center text-white font-bold text-4xl`}
                    >
                      {salon.nombre.substring(0, 1).toUpperCase()}
                    </div>
                  )}

                  {/* Botón favorito */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorito(salon.id);
                    }}
                    className="absolute top-2 right-2 bg-white rounded-full p-2 shadow hover:bg-gray-100 transition z-10"
                  >
                    <FaHeart
                      className={`w-4 h-4 ${isFavorito(salon.id) ? "text-red-500" : "text-gray-400"
                        }`}
                    />
                  </button>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-lg truncate">{salon.nombre}</h3>
                  <p className="text-gray-500 text-sm truncate">
                    {salon.localidad}, {salon.provincia}
                  </p>

                  <div className="flex items-center text-gray-600 text-sm mt-2">
                    <FaUserFriends className="mr-2 text-green-600" />
                    {salon.capacidad} personas
                  </div>

                  <div className="flex items-center text-sm mt-1">
                    <FaStar className="text-yellow-400 mr-1" />
                    <span className="font-medium">
                      {parseFloat(salon.calificacion_promedio || 0) > 0
                        ? parseFloat(salon.calificacion_promedio).toFixed(1)
                        : 'Nuevo'}
                    </span>
                    {parseInt(salon.total_resenas || 0) > 0 && (
                      <span className="text-gray-500 ml-1">
                        ({salon.total_resenas})
                      </span>
                    )}
                  </div>

                  {salon.descuento_activo && salon.descuento_porcentaje > 0 ? (
                    <div className="mt-3">
                      <span className="text-gray-400 line-through text-sm mr-2">
                        ${parseFloat(salon.precio_base).toLocaleString('es-AR')}
                      </span>
                      <span className="text-orange-600 font-bold">
                        ${Math.round(parseFloat(salon.precio_base) - (parseFloat(salon.precio_base) * salon.descuento_porcentaje / 100)).toLocaleString('es-AR')}
                      </span>
                      <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-2">
                        -{salon.descuento_porcentaje}%
                      </span>
                    </div>
                  ) : (
                    <p className="text-green-600 font-bold mt-3">
                      ${parseFloat(salon.precio_base).toLocaleString('es-AR')}
                    </p>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVerDetalles(salon.id);
                    }}
                    className="mt-3 w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
                  >
                    Ver Detalles
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Flecha Izquierda */}
        {salones.length > 3 && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white shadow-md w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5 text-gray-600"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        {/* Flecha Derecha */}
        {salones.length > 3 && (
          <button
            onClick={() => scroll("right")}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white shadow-md w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5 text-gray-600"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}