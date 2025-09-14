import { FaUsers, FaRulerCombined, FaCar, FaClock, FaStar } from "react-icons/fa";

export default function InfoGeneral({ salon }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold">{salon.nombre}</h1>
      <p className="text-gray-600">{salon.direccion}</p>

      <div className="flex items-center gap-2 mt-2 text-yellow-500">
        <FaStar />
        <span className="font-semibold">{salon.rating}</span>
        <span className="text-gray-600">({salon.reseñas} reseñas)</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
        <div className="flex items-center gap-2">
          <FaUsers className="text-emerald-600" />
          <span>{salon.capacidad} personas</span>
        </div>
        <div className="flex items-center gap-2">
          <FaRulerCombined className="text-emerald-600" />
          <span>{salon.superficie} m²</span>
        </div>
        <div className="flex items-center gap-2">
          <FaCar className="text-emerald-600" />
          <span>{salon.estacionamiento} autos</span>
        </div>
        <div className="flex items-center gap-2">
          <FaClock className="text-emerald-600" />
          <span>{salon.horario}</span>
        </div>
      </div>
    </div>
  );
}
