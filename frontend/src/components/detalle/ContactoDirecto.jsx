import { FaPhoneAlt, FaEnvelope, FaWhatsapp } from "react-icons/fa";

export default function ContactoDirecto({ salon }) {
  return (
    <div className="p-5 border rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-3">Contacto directo</h2>
      <p className="text-gray-600 text-sm mb-4">¿Te interesa reservar o pedir más información?</p>

      <div className="space-y-3">
        <a
          href="tel:+541123456789"
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
        >
          <FaPhoneAlt /> Llamar
        </a>

        <a
          href="mailto:info@salonelegance.com"
          className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition"
        >
          <FaEnvelope /> Enviar Email
        </a>

        <a
          href="https://wa.me/541123456789"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
        >
          <FaWhatsapp /> WhatsApp
        </a>
      </div>
    </div>
  );
}
