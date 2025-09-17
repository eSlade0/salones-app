import { useState } from "react";
import {
  FaLifeRing,
  FaSearch,
  FaCalendarCheck,
  FaBuilding,
  FaCreditCard,
  FaUserCog,
} from "react-icons/fa";

export default function Hero() {
  const [search, setSearch] = useState("");

  const searchQuestions = (value) => {
    setSearch(value);
    console.log("Buscando:", value);
  };

  const filterByCategory = (category) => {
    console.log("Filtrar por:", category);
  };

  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-400 text-white py-20 rounded-b-3xl shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <FaLifeRing className="text-6xl mb-6 opacity-90 mx-auto" />
          </div>
          <h1 className="text-5xl font-bold mb-6">Centro de Ayuda</h1>
          <p className="text-xl text-emerald-50 mb-10 max-w-2xl mx-auto">
            Encuentra respuestas rápidas a tus preguntas o contáctanos
            directamente. Estamos aquí para ayudarte en cada paso.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Busca tu pregunta..."
                value={search}
                onChange={(e) => searchQuestions(e.target.value)}
                className="w-full pl-12 pr-4 py-4 text-gray-900 bg-white rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 text-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            ¿Qué necesitas saber?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Reservas */}
            <div
              className="bg-white rounded-xl shadow-lg p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
              onClick={() => filterByCategory("reservas")}
            >
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaCalendarCheck className="text-emerald-600 text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Reservas
              </h3>
              <p className="text-gray-600 text-sm">
                Cómo reservar, modificar y cancelar
              </p>
            </div>

            {/* Publicar salón */}
            <div
              className="bg-white rounded-xl shadow-lg p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
              onClick={() => filterByCategory("publicar")}
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaBuilding className="text-blue-600 text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Publicar Salón
              </h3>
              <p className="text-gray-600 text-sm">Guía para propietarios</p>
            </div>

            {/* Pagos */}
            <div
              className="bg-white rounded-xl shadow-lg p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
              onClick={() => filterByCategory("pagos")}
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaCreditCard className="text-purple-600 text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Pagos
              </h3>
              <p className="text-gray-600 text-sm">Métodos y facturación</p>
            </div>

            {/* Mi cuenta */}
            <div
              className="bg-white rounded-xl shadow-lg p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
              onClick={() => filterByCategory("cuenta")}
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUserCog className="text-orange-600 text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Mi Cuenta
              </h3>
              <p className="text-gray-600 text-sm">Perfil y configuración</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
