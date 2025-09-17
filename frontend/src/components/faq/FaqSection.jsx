import FAQItem from "./FAQItem";

const faqs = [
  {
    question: "¿Cómo puedo reservar un salón?",
    answer:
      "Puedes registrarte, iniciar sesión y acceder a la sección de salones disponibles para realizar tu reserva.",
  },
  {
    question: "¿Puedo cancelar una reserva?",
    answer:
      "Sí, las reservas pueden cancelarse hasta 48 horas antes del evento sin costo adicional.",
  },
  {
    question: "¿Los salones incluyen catering?",
    answer:
      "Algunos salones ofrecen servicios de catering como adicional. Puedes verlo en la descripción de cada salón.",
  },
];

export default function FAQSection() {
  return (
    <section className="max-w-3xl mx-auto mt-12 space-y-4">
      {faqs.map((faq, i) => (
        <FAQItem key={i} question={faq.question} answer={faq.answer} />
      ))}
    </section>
  );
}
