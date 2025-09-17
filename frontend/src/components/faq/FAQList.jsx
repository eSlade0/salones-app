import { useState } from "react";
import FAQItem from "./FAQItem";

export default function FAQList({ faqs }) {
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");

  const filteredFAQs = faqs.filter(faq => {
    const matchesCategory = filter === "" || faq.category === filter;
    const matchesSearch =
      faq.title.toLowerCase().includes(search.toLowerCase()) ||
      faq.content.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Preguntas Frecuentes</h2>
        {filter && (
          <button
            onClick={() => setFilter("")}
            className="text-emerald-600 hover:text-emerald-700 font-medium"
          >
            <i className="fas fa-times mr-2"></i>Limpiar filtros
          </button>
        )}
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Busca tu pregunta..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-300"
        />
      </div>

      <div className="space-y-4" id="faq-container">
        {filteredFAQs.map((faq, idx) => (
          <FAQItem key={idx} title={faq.title} category={faq.category}>
            <div className={`p-6 rounded-lg ${faq.bgClass}`}>{faq.content}</div>
          </FAQItem>
        ))}
      </div>
    </div>
  );
}
