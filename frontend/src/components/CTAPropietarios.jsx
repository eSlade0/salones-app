import { FaBuilding, FaChartLine, FaHandshake, FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function CTAPropietarios() {
  const navigate = useNavigate();

  const beneficios = [
    {
      icono: <FaChartLine className="text-3xl" />,
      titulo: "Aumenta tus reservas",
      descripcion: "Llega a miles de clientes potenciales"
    },
    {
      icono: <FaBuilding className="text-3xl" />,
      titulo: "Gestión sencilla",
      descripcion: "Panel de control intuitivo y completo"
    },
    {
      icono: <FaHandshake className="text-3xl" />,
      titulo: "Soporte dedicado",
      descripcion: "Te acompañamos en todo el proceso"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Contenido izquierdo */}
          <div>
            <span className="inline-block bg-emerald-600 text-white text-sm font-semibold px-4 py-2 rounded-full mb-4">
              ¿Eres propietario?
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight text-gray-900">
              Publica tu salón y
              <span className="block text-emerald-600">aumenta tus ventas</span>
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Únete a la plataforma líder de salones de eventos en Argentina. 
              Miles de personas buscan el lugar perfecto cada día.
            </p>

            {/* Botones */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/register')}
                className="group bg-emerald-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg inline-flex items-center justify-center gap-2"
              >
                Publicar mi salón
                <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/como-funciona')}
                className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 border-2 border-emerald-600"
              >
                Más información
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mt-12">
              <div>
                <div className="text-3xl font-bold text-emerald-600 mb-1">500+</div>
                <div className="text-sm text-gray-600">Salones activos</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-emerald-600 mb-1">2K+</div>
                <div className="text-sm text-gray-600">Reservas/mes</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-emerald-600 mb-1">95%</div>
                <div className="text-sm text-gray-600">Tasa de éxito</div>
              </div>
            </div>
          </div>

          {/* Beneficios derecha */}
          <div className="space-y-6">
            {beneficios.map((beneficio, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-200"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-emerald-100 text-emerald-600 p-4 rounded-xl flex-shrink-0">
                    {beneficio.icono}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900">{beneficio.titulo}</h3>
                    <p className="text-gray-600">{beneficio.descripcion}</p>
                  </div>
                </div>
              </div>
            ))}

            {/* Trustpilot-style rating */}
            <div className="bg-emerald-50 rounded-2xl p-6 border-2 border-emerald-200">
              <div className="flex items-center gap-2 mb-2">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400 text-xl">★</span>
                ))}
              </div>
              <p className="text-sm text-gray-700">
                "La mejor decisión para mi negocio. En 3 meses duplicamos nuestras reservas."
                <span className="block mt-1 text-gray-600 italic font-medium">- Juan P., Propietario</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}