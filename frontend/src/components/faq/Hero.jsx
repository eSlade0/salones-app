export default function Hero({ searchTerm, setSearchTerm }) {
  return (
    <section className="gradient-bg text-white py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-8">
          <i className="fas fa-life-ring text-6xl mb-6 opacity-90"></i>
        </div>
        <h1 className="text-5xl font-bold mb-6">Centro de Ayuda</h1>
        <p className="text-xl text-emerald-100 mb-10 max-w-2xl mx-auto">
          Encuentra respuestas rápidas a tus preguntas o contáctanos directamente. 
          Estamos aquí para ayudarte en cada paso.
        </p>
        
        {/* Search Bar */}
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <i className="fas fa-search text-gray-400"></i>
            </div>
            <input
              type="text"
              placeholder="Busca tu pregunta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-gray-900 bg-white rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 text-lg search-focus"
            />
          </div>
        </div>
      </div>
    </section>
  );
}