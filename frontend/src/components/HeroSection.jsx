import { Link } from "react-router-dom";

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-tr from-indigo-500 to-purple-600 pt-20 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Encontrá el Salón{" "}
          <span className="block text-yellow-300">Perfecto para tu Evento</span>
        </h1>

        <p className="text-lg md:text-xl text-white/90 mb-10 max-w-3xl mx-auto">
          Descubrí los mejores salones de eventos en Catamarca. Desde bodas
          elegantes hasta fiestas infantiles, tenemos el espacio ideal para cada ocasión.
        </p>

        <Link
          to="/salones"
          className="inline-flex items-center gap-3 bg-indigo-700 hover:bg-indigo-800 
                     text-white px-8 py-4 rounded-lg text-lg font-medium transition-colors"
        >
          {/* Simple ícono SVG para no depender de FontAwesome por ahora */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5"
               viewBox="0 0 20 20" fill="currentColor">
            <path d="M4 3a2 2 0 00-2 2v11h2V5h2V3H4zm3 0h6v2H7V3zm8 2h2v11h-2V5zM7 7h6v9H7V7z" />
          </svg>
          Ver todos los salones
        </Link>
      </div>
    </section>
  );
}
