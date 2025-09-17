import Hero from "../components/faq/Hero";
import FAQList from "../components/faq/FAQList";
import ContactSidebar from "../components/faq/ContactSidebar";
import FloatingChat from "../components/faq/FloatingChat";

// Array de preguntas frecuentes
const faqsData = [
  {
    title: "¿Cómo puedo hacer una reserva?",
    category: "reservas",
    content: "Para hacer una reserva, inicia sesión en tu cuenta, selecciona el salón que te interese y elige la fecha y hora disponibles.",
    bgClass: "bg-blue-50"
  },
  {
    title: "¿Cuál es la política de cancelación?",
    category: "pagos",
    content: "Puedes cancelar tu reserva hasta 48 horas antes del evento para obtener un reembolso completo.",
    bgClass: "bg-green-50"
  },
  {
    title: "¿Qué métodos de pago aceptan?",
    category: "pagos",
    content: "Aceptamos tarjetas de crédito, débito y transferencias bancarias.",
    bgClass: "bg-green-50"
  },
  {
    title: "¿Puedo modificar mi reserva?",
    category: "reservas",
    content: "Sí, puedes modificar tu reserva hasta 72 horas antes del evento, sujeto a disponibilidad.",
    bgClass: "bg-blue-50"
  },
  // Agrega más FAQs según necesites
];

export default function FAQPage() {
  return (
    <div className="px-4 md:px-8">
      <Hero />
      <FAQList faqs={faqsData} /> {/* Pasa el array de FAQs como prop */}
      <ContactSidebar />
      <FloatingChat />
    </div>
  );
}