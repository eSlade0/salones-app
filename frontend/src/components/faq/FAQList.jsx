import FAQItem from "./FAQItem";

export default function FAQList({ faqs, searchTerm, selectedCategory, setSelectedCategory }) {
  const filteredFAQs = faqs.filter(faq => {
    const matchesCategory = !selectedCategory || faq.category === selectedCategory;
    const matchesSearch = 
      !searchTerm || 
      faq.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (faq.content && faq.content.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  const clearFilters = () => {
    setSelectedCategory("");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Preguntas Frecuentes</h2>
        {selectedCategory && (
          <button
            onClick={clearFilters}
            className="text-emerald-600 hover:text-emerald-700 font-medium"
          >
            <i className="fas fa-times mr-2"></i>Limpiar filtros
          </button>
        )}
      </div>

      <div className="space-y-4" id="faq-container">
        {filteredFAQs.map((faq) => (
          <FAQItem key={faq.id} faq={faq} />
        ))}
        
        {filteredFAQs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No se encontraron preguntas que coincidan con tu búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  );
}