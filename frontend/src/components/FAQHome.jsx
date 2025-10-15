import { useState } from "react";
import { FaChevronDown, FaChevronUp, FaQuestionCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function FAQHome() {
  const [openIndex, setOpenIndex] = useState(0);
  const navigate = useNavigate();

  const faqs = [
    {
      pregunta: "¿Cómo hago una reserva?",
      respuesta: "Es muy simple: buscá el salón que te guste, verificá disponibilidad, completá tus datos y confirmá. Recibirás un email con todos los detalles de tu reserva."
    },
    {
      pregunta: "¿Puedo cancelar o modificar mi reserva?",
      respuesta: "Sí, podés modificar o cancelar tu reserva desde tu perfil. Las políticas de cancelación dependen de cada salón y se muestran antes de confirmar."
    },
    {
      pregunta: "¿Cómo funcionan los pagos?",
      respuesta: "Trabajamos con plataformas de pago seguras. Algunos salones requieren una seña para confirmar, otros el pago completo. Todo se detalla antes de reservar."
    },
    {
      pregunta: "¿Los precios incluyen todo?",
      respuesta: "Los precios base incluyen el alquiler del salón. Servicios adicionales (catering, decoración, etc.) se cotizan por separado. Cada salón detalla qué está incluido."
    },
    {
      pregunta: "¿Puedo visitar el salón antes de reservar?",
      respuesta: "¡Claro! Recomendamos contactar directamente al propietario para coordinar una visita. Todos los salones tienen un botón de contacto en su perfil."
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
            <FaQuestionCircle className="text-3xl text-emerald-600" />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
            Preguntas Frecuentes
          </h2>
          <p className="text-lg text-gray-600">
            Todo lo que necesitás saber para reservar tu salón perfecto
          </p>
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-gray-50 rounded-xl overflow-hidden border-2 border-transparent hover:border-emerald-200 transition-all duration-300"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className="font-semibold text-gray-900 text-lg pr-4">
                  {faq.pregunta}
                </span>
                <div className="flex-shrink-0 w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  {openIndex === index ? (
                    <FaChevronUp className="text-emerald-600" />
                  ) : (
                    <FaChevronDown className="text-emerald-600" />
                  )}
                </div>
              </button>
              
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? "max-h-96" : "max-h-0"
                }`}
              >
                <div className="px-6 pb-6 text-gray-600 leading-relaxed">
                  {faq.respuesta}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-10">
          <p className="text-gray-600 mb-4">
            ¿Tenés más preguntas? Estamos para ayudarte
          </p>
          <button
            onClick={() => navigate('/como-funciona')}
            className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-all duration-300 inline-flex items-center gap-2"
          >
            Ver todas las preguntas
            <FaChevronDown className="rotate-[-90deg]" />
          </button>
        </div>
      </div>
    </section>
  );
}