import { useState } from "react";

export default function Disponibilidad() {
  const [fecha, setFecha] = useState("");

  const consultarDisponibilidad = () => {
    if (!fecha) {
      alert("Por favor selecciona una fecha.");
      return;
    }
    alert(`Consultando disponibilidad para el ${fecha}...`);
  };

  return (
    <div className="p-5 border rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-3">Consultar Disponibilidad</h2>
      <p className="text-gray-600 text-sm mb-4">Elegí la fecha de tu evento y verificá si está disponible.</p>

      <input
        type="date"
        value={fecha}
        onChange={(e) => setFecha(e.target.value)}
        className="w-full border px-3 py-2 rounded-lg mb-3 focus:ring-2 focus:ring-emerald-600 outline-none"
      />

      <button
        onClick={consultarDisponibilidad}
        className="w-full bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
      >
        Consultar
      </button>
    </div>
  );
}
