import { FaSearch, FaCalendarCheck, FaSmile } from "react-icons/fa";

export default function ComoFunciona() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-12">
          ¿Cómo funciona?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Paso 1 */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <FaSearch className="text-emerald-600 text-2xl" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Buscá y Compará</h3>
            <p className="text-gray-600 text-sm">
              Explorá nuestra amplia selección de salones y compará precios, ubicaciones y servicios.
            </p>
          </div>

          {/* Paso 2 */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <FaCalendarCheck className="text-orange-600 text-2xl" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Reservá Online</h3>
            <p className="text-gray-600 text-sm">
              Seleccioná tu fecha, confirmá los detalles y realizá tu reserva de forma segura.
            </p>
          </div>

          {/* Paso 3 */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <FaSmile className="text-amber-500 text-2xl" />
            </div>
            <h3 className="text-lg font-semibold mb-2">¡Celebrá!</h3>
            <p className="text-gray-600 text-sm">
              Disfrutá de tu evento perfecto. Nosotros nos encargamos de todos los detalles.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
