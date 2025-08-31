import { FaStar, FaSearch, FaArrowRight, FaPlay, FaCalendarCheck, FaBuilding } from "react-icons/fa";

export default function HeroSection() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-orange-50 pt-16 w-full">
        {/* Background decorative elements */}
          <div className="absolute inset-0 w-full h-full">
    <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
    <div className="absolute top-40 right-10 w-72 h-72 bg-orange-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
    <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-amber-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
  </div>


        <div className="relative pt-20 pb-32 w-full">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center px-4 py-2 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium mb-8">
              <FaStar className="text-amber-500 mr-2" />
              #1 Plataforma de Salones en Argentina
            </div>

            {/* Main heading */}
            <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6 leading-tight">
              Tu Evento Perfecto
              <span className="block bg-gradient-to-r from-emerald-600 to-orange-500 bg-clip-text text-transparent">
                Comienza Aquí
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-gray-600 mb-12 leading-relaxed">
              Conectamos tus sueños con los espacios más increíbles de Buenos Aires.{" "}
              <span className="font-semibold text-emerald-600">Más de 500 salones</span> esperándote.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <button className="group bg-emerald-600 text-white px-8 py-4 rounded-2xl hover:bg-emerald-700 font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl inline-flex items-center">
                <FaSearch className="mr-3 group-hover:rotate-12 transition-transform" />
                Explorar Salones
                <FaArrowRight className="ml-3 group-hover:translate-x-1 transition-transform" />
              </button>

              <button className="group bg-white text-emerald-600 px-8 py-4 rounded-2xl hover:bg-gray-50 font-semibold text-lg transition-all duration-300 border-2 border-emerald-200 hover:border-emerald-300 inline-flex items-center">
                <FaPlay className="mr-3 group-hover:scale-110 transition-transform" />
                Ver Cómo Funciona
              </button>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 ">
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-emerald-600 mb-2">500+</div>
                <div className="text-gray-600 text-sm md:text-base">Salones Únicos</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-orange-500 mb-2">15K+</div>
                <div className="text-gray-600 text-sm md:text-base">Eventos Exitosos</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-amber-500 mb-2">4.9★</div>
                <div className="text-gray-600 text-sm md:text-base">Calificación</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-emerald-600 mb-2">24/7</div>
                <div className="text-gray-600 text-sm md:text-base">Soporte</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <div className="relative -mt-8 mb-16">
        {/* Mantén el max-w-4xl aquí para que el CTA siga centrado y no ocupe todo el ancho */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <FaSearch className="text-emerald-600 text-2xl" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Explorá Salones</h3>
                <p className="text-gray-600 text-sm">Más de 500 espacios únicos para tu evento</p>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                  <FaCalendarCheck className="text-orange-600 text-2xl" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Reservá Fácil</h3>
                <p className="text-gray-600 text-sm">Proceso simple y seguro en minutos</p>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
                  <FaStar className="text-amber-600 text-2xl" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Evento Perfecto</h3>
                <p className="text-gray-600 text-sm">Garantía de satisfacción del 98%</p>
              </div>
            </div>

            <div className="space-y-4">
              <button className="bg-emerald-600 text-white px-8 py-4 rounded-lg hover:bg-emerald-700 font-medium text-lg transition-colors inline-flex items-center">
                <FaBuilding className="mr-3" />
                Ver Todos los Salones
              </button>

              <p className="text-gray-500 text-sm">
                ¿Tenés un salón?{" "}
                <a href="#" className="text-emerald-600 hover:text-emerald-800 font-medium">
                  Registralo gratis
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
