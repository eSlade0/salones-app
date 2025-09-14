import { FaStar } from "react-icons/fa";

export default function Resenas({ rating, total }) {
  const stars = Math.round(rating);

  return (
    <section className="mb-6">
      <h2 className="text-2xl font-semibold mb-4">Reseñas</h2>

      {/* Rating general */}
      <div className="flex items-center gap-4 mb-4">
        <span className="text-4xl font-bold">{rating}</span>
        <div className="flex flex-col">
          <div className="flex text-yellow-500">
            {Array.from({ length: 5 }, (_, i) => (
              <FaStar key={i} className={i < stars ? "text-yellow-500" : "text-gray-300"} />
            ))}
          </div>
          <span className="text-gray-600 text-sm">{total} reseñas en total</span>
        </div>
      </div>

      {/* Ejemplos de reseñas */}
      <div className="space-y-4">
        {[
          { nombre: "María López", comentario: "El lugar es increíble, amplio y muy bien decorado. La atención excelente.", estrellas: 5 },
          { nombre: "Carlos Pérez", comentario: "Muy buen salón, solo recomendaría mejorar el servicio de catering.", estrellas: 4 },
        ].map((r, i) => (
          <div key={i} className="p-4 border rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{r.nombre}</h3>
              <div className="flex text-yellow-500">
                {Array.from({ length: 5 }, (_, j) => (
                  <FaStar key={j} className={j < r.estrellas ? "text-yellow-500" : "text-gray-300"} />
                ))}
              </div>
            </div>
            <p className="text-gray-700 mt-2">{r.comentario}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
