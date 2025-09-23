  import { FaCheckCircle, FaUtensils, FaCamera, FaPaintBrush, FaMusic } from "react-icons/fa";

  export default function Servicios() {
    return (
      <section className="mb-6">
        <h2 className="text-2xl font-semibold mb-4">Servicios</h2>

        {/* Incluidos */}
        <div className="grid md:grid-cols-2 gap-2 text-gray-700">
          {[
            "Sistema de sonido profesional",
            "Mesas y sillas para 120 personas",
            "WiFi de alta velocidad",
            "Iluminación LED regulable",
            "Estacionamiento gratuito",
            "Aire acondicionado/calefacción",
          ].map((srv, i) => (
            <div key={i} className="flex items-center gap-2">
              <FaCheckCircle className="text-emerald-600" />
              {srv}
            </div>
          ))}
        </div>

        {/* Opcionales */}
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Servicios opcionales</h3>
          <ul className="grid md:grid-cols-2 gap-2 text-gray-700">
            <li className="flex items-center gap-2"><FaUtensils /> Catering completo <span className="text-sm text-gray-500">desde $8.000/persona</span></li>
            <li className="flex items-center gap-2"><FaCamera /> Fotografía profesional <span className="text-sm text-gray-500">desde $35.000</span></li>
            <li className="flex items-center gap-2"><FaPaintBrush /> Decoración temática <span className="text-sm text-gray-500">desde $45.000</span></li>
            <li className="flex items-center gap-2"><FaMusic /> DJ profesional <span className="text-sm text-gray-500">desde $25.000</span></li>
          </ul>
        </div>
      </section>
    );
  }
