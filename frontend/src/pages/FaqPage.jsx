import { Phone, Mail, Clock, MessageCircle } from "lucide-react";
import FaqSection from "../components/faq/FaqSection";

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-white shadow-sm py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-3xl font-bold text-green-700">
            ¿En qué podemos ayudarte? 🤝
          </h1>
          <p className="text-gray-600 mt-2">
            Encuentra respuestas rápidas o contáctanos directamente
          </p>
          <div className="mt-6 max-w-xl mx-auto">
            <input
              type="text"
              placeholder="Buscar en preguntas frecuentes..."
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-600 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Preguntas frecuentes */}
        <div className="lg:col-span-2 space-y-8">
          <FaqSection
            title="Para Clientes"
            items={[
              {
                question: "¿Cómo hago una reserva?",
                answer:
                  "Solo necesitas registrarte, elegir el salón que más te guste y confirmar la reserva con un clic.",
              },
              {
                question: "¿Qué métodos de pago aceptan?",
                answer:
                  "Aceptamos tarjeta de crédito, débito y transferencias bancarias.",
              },
              {
                question: "¿Puedo cancelar mi reserva?",
                answer:
                  "Sí, las reservas pueden cancelarse hasta 48 horas antes sin cargo adicional.",
              },
              {
                question: "¿Qué incluye el precio del alquiler?",
                answer:
                  "El precio incluye el uso del salón en el horario contratado y los servicios especificados en la descripción.",
              },
            ]}
          />

          <FaqSection
            title="Para Propietarios"
            items={[
              {
                question: "¿Qué necesito para publicar mi salón?",
                answer:
                  "Debes registrarte como propietario y cargar fotos, descripción y precio de tu salón.",
              },
              {
                question: "¿Cuánto cobran de comisión?",
                answer: "La comisión es del 10% por cada reserva confirmada.",
              },
              {
                question: "¿Cuándo recibo el pago?",
                answer:
                  "Los pagos se acreditan dentro de las 48 hs posteriores a la reserva.",
              },
              {
                question: "¿Cómo mejoro la visibilidad de mi salón?",
                answer:
                  "Recomendamos subir fotos de alta calidad y mantener precios competitivos.",
              },
            ]}
          />

          <FaqSection
            title="Pagos y Facturación"
            items={[
              {
                question: "¿Es seguro pagar online?",
                answer:
                  "Sí, contamos con pasarelas de pago seguras y encriptadas.",
              },
              {
                question: "¿Emiten factura?",
                answer:
                  "Sí, una vez confirmada la reserva puedes solicitar la factura correspondiente.",
              },
            ]}
          />
        </div>

        {/* Contacto */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            <h3 className="text-lg font-semibold text-green-700 mb-2">
              Contáctanos
            </h3>
            <div className="flex items-center gap-3">
              <Phone className="text-green-600" />
              <p>+54 11 1234-5678</p>
            </div>
            <div className="flex items-center gap-3">
              <MessageCircle className="text-green-600" />
              <p>Chat en vivo</p>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="text-green-600" />
              <p>soporte@eventum.com</p>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="text-green-600" />
              <p>Lun-Dom 9:00 - 22:00</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-green-700 mb-4">
              Enviar Mensaje
            </h3>
            <form className="space-y-4">
              <input
                type="text"
                placeholder="Nombre completo"
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-green-600 outline-none"
              />
              <input
                type="email"
                placeholder="Email"
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-green-600 outline-none"
              />
              <input
                type="text"
                placeholder="Teléfono (opcional)"
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-green-600 outline-none"
              />
              <select className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-green-600 outline-none">
                <option>Problema con reserva</option>
                <option>Consulta general</option>
                <option>Publicar salón</option>
              </select>
              <textarea
                rows="4"
                placeholder="Escribe tu mensaje..."
                className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-green-600 outline-none"
              ></textarea>
              <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg">
                Enviar Mensaje
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
