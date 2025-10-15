import { FaRing, FaBirthdayCake, FaGraduationCap, FaBriefcase, FaHeart, FaChild } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function CategoriasEventos() {
  const navigate = useNavigate();

  const categorias = [
    {
      icono: <FaRing className="text-4xl" />,
      titulo: "Bodas",
      descripcion: "El día más especial",
      color: "from-pink-500 to-rose-500",
      capacidad: "200+"
    },
    {
      icono: <FaBirthdayCake className="text-4xl" />,
      titulo: "Cumpleaños",
      descripcion: "Celebraciones únicas",
      color: "from-purple-500 to-pink-500",
      capacidad: "50-150"
    },
    {
      icono: <FaGraduationCap className="text-4xl" />,
      titulo: "Graduaciones",
      descripcion: "Tu logro merece festejo",
      color: "from-blue-500 to-cyan-500",
      capacidad: "100+"
    },
    {
      icono: <FaBriefcase className="text-4xl" />,
      titulo: "Eventos Corporativos",
      descripcion: "Profesional y elegante",
      color: "from-gray-600 to-gray-800",
      capacidad: "50-300"
    },
    {
      icono: <FaHeart className="text-4xl" />,
      titulo: "Aniversarios",
      descripcion: "Momentos inolvidables",
      color: "from-red-500 to-pink-500",
      capacidad: "50-100"
    },
    {
      icono: <FaChild className="text-4xl" />,
      titulo: "Eventos Infantiles",
      descripcion: "Diversión garantizada",
      color: "from-yellow-400 to-orange-500",
      capacidad: "30-80"
    }
  ];

  const handleCategoriaClick = (categoria) => {
    navigate(`/salones?evento=${categoria.titulo}`);
  };

  return (
    <section className="py-16 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
            ¿Qué evento estás planeando?
          </h2>
          <p className="text-lg text-gray-600">
            Encuentra el salón perfecto para cada ocasión
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categorias.map((categoria, index) => (
            <button
              key={index}
              onClick={() => handleCategoriaClick(categoria)}
              className="group relative bg-white rounded-2xl p-6 shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden"
            >
              {/* Gradient background on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${categoria.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
              
              {/* Content */}
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className={`bg-gradient-to-br ${categoria.color} text-white p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {categoria.icono}
                </div>
                <h3 className="font-bold text-gray-800 mb-1 group-hover:text-emerald-600 transition-colors">
                  {categoria.titulo}
                </h3>
                <p className="text-xs text-gray-500 mb-2">{categoria.descripcion}</p>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  {categoria.capacidad} personas
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}