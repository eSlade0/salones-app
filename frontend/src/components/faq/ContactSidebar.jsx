import { useState } from "react";
import { FaPaperPlane, FaPhone, FaEnvelope, FaClock } from "react-icons/fa";

export default function ContactSidebar() {
  const [status, setStatus] = useState("idle");

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("sending");
    setTimeout(() => setStatus("success"), 1500);
    setTimeout(() => setStatus("idle"), 3500);
    e.target.reset();
  };

  return (
    <div className="space-y-6 sticky top-8">
      {/* Form */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">¿Necesitas más ayuda?</h3>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input type="text" placeholder="Nombre" required className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <input type="email" placeholder="Email" required className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <select className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500">
            <option>Problema con reserva</option>
            <option>Quiero publicar mi salón</option>
            <option>Problema de pago</option>
            <option>Sugerencia</option>
            <option>Otro</option>
          </select>
          <textarea placeholder="Describe tu consulta..." required rows="4" className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
          <button type="submit" className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors ${status === "success" ? "bg-green-600" : "bg-emerald-600 hover:bg-emerald-700"}`}>
            {status === "sending" ? "Enviando..." : status === "success" ? "¡Enviado!" : "Enviar Mensaje"}
          </button>
        </form>
      </div>

      {/* Info */}
      <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
        <div className="flex items-center"><FaPhone className="text-emerald-600 mr-3"/> <div><div className="font-medium text-gray-900">Teléfono</div><div className="text-gray-600">+54 11 1234-5678</div></div></div>
        <div className="flex items-center"><FaEnvelope className="text-blue-600 mr-3"/> <div><div className="font-medium text-gray-900">Email</div><div className="text-gray-600">soporte@eventum.com</div></div></div>
        <div className="flex items-center"><FaClock className="text-purple-600 mr-3"/> <div><div className="font-medium text-gray-900">Horario</div><div className="text-gray-600">24/7 disponible</div></div></div>
      </div>
    </div>
  );
}
