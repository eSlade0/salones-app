import { useRef, useState } from "react";
import { FaStar, FaUserFriends, FaHeart } from "react-icons/fa";

export default function SalonesCarousel() {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (direction === "left") {
      scrollRef.current.scrollBy({ left: -300, behavior: "smooth" });
    } else {
      scrollRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  const salonesData = [
    {
      nombre: "Salón Crystal",
      ubicacion: "Recoleta, Buenos Aires",
      precio: "$38,500",
      capacidad: "150 personas",
      rating: 4.7,
      color: "from-yellow-400 to-orange-500",
    },
    {
      nombre: "Espacio Moderno",
      ubicacion: "Puerto Madero, Buenos Aires",
      precio: "$55,000",
      capacidad: "200 personas",
      rating: 5,
      color: "from-pink-500 to-purple-500",
    },
    {
      nombre: "Quinta Los Olivos",
      ubicacion: "San Isidro, Buenos Aires",
      precio: "$85,000",
      capacidad: "300 personas",
      rating: 4.6,
      color: "from-green-400 to-lime-500",
    },
    {
      nombre: "Salón Imperial",
      ubicacion: "Palermo, Buenos Aires",
      precio: "$62,000",
      capacidad: "250 personas",
      rating: 4.8,
      color: "from-blue-400 to-indigo-500",
    },
    {
      nombre: "Jardín Encantado",
      ubicacion: "Belgrano, Buenos Aires",
      precio: "$45,000",
      capacidad: "180 personas",
      rating: 4.5,
      color: "from-rose-400 to-pink-500",
    },
    {
      nombre: "Terraza Urbana",
      ubicacion: "Microcentro, Buenos Aires",
      precio: "$70,000",
      capacidad: "220 personas",
      rating: 4.9,
      color: "from-teal-400 to-cyan-500",
    },
    {
      nombre: "Villa Toscana",
      ubicacion: "Tigre, Buenos Aires",
      precio: "$90,000",
      capacidad: "350 personas",
      rating: 4.7,
      color: "from-red-400 to-yellow-500",
    },
    {
      nombre: "Salón Real",
      ubicacion: "Caballito, Buenos Aires",
      precio: "$50,000",
      capacidad: "160 personas",
      rating: 4.4,
      color: "from-purple-500 to-fuchsia-500",
    },
  ];

  const [favoritos, setFavoritos] = useState(Array(salonesData.length).fill(false));

  const toggleFavorito = (index) => {
    const nuevosFavoritos = [...favoritos];
    nuevosFavoritos[index] = !nuevosFavoritos[index];
    setFavoritos(nuevosFavoritos);
  };

  return (
    <section className="w-full py-12">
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
          {salonesData.map((salon, index) => (
            <div
              key={index}
              className="relative min-w-[260px] max-w-xs bg-white rounded-2xl shadow-lg hover:shadow-xl transition"
            >
              {/* Imagen con gradiente */}
              <div
                className={`h-36 bg-gradient-to-r ${salon.color} rounded-t-2xl flex items-center justify-center text-white font-bold relative`}
              >
                Imagen
                <button
                  onClick={() => toggleFavorito(index)}
                  className="absolute top-2 right-2 bg-white rounded-full p-2 shadow hover:bg-gray-100"
                >
                  <FaHeart
                    className={`w-4 h-4 ${
                      favoritos[index] ? "text-red-500" : "text-gray-400"
                    }`}
                  />
                </button>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="font-semibold text-lg">{salon.nombre}</h3>
                <p className="text-gray-500 text-sm">{salon.ubicacion}</p>

                <div className="flex items-center text-gray-600 text-sm mt-2">
                  <FaUserFriends className="mr-2 text-green-600" /> {salon.capacidad}
                </div>

                <div className="flex items-center text-sm mt-1">
                  <FaStar className="text-yellow-400 mr-1" />
                  <span className="font-medium">{salon.rating}</span>
                </div>

                <p className="text-green-600 font-bold mt-3">{salon.precio}</p>

                <button className="mt-3 w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">
                  Ver Detalles
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Flecha Izquierda */}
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

        {/* Flecha Derecha */}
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
      </div>
    </section>
  );
}
