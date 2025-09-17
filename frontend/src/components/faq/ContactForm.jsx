import { useState } from "react";

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simular envío
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      
      // Resetear después de 2 segundos
      setTimeout(() => {
        setIsSubmitted(false);
        e.target.reset();
      }, 2000);
    }, 1500);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">¿Necesitas más ayuda?</h3>
      
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Nombre</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Tu nombre"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input
            type="email"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="tu@email.com"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Asunto</label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500">
            <option>Problema con reserva</option>
            <option>Quiero publicar mi salón</option>
            <option>Problema de pago</option>
            <option>Sugerencia</option>
            <option>Otro</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Mensaje</label>
          <textarea
            rows="4"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
            placeholder="Describe tu consulta..."
          ></textarea>
        </div>
        
        <button
          type="submit"
          disabled={isSubmitting || isSubmitted}
          className={`w-full text-white py-3 px-4 rounded-lg transition-colors font-medium ${
            isSubmitted 
              ? "bg-green-600" 
              : isSubmitting 
                ? "bg-emerald-400" 
                : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          {isSubmitting ? (
            <><i className="fas fa-spinner fa-spin mr-2"></i>Enviando...</>
          ) : isSubmitted ? (
            <><i className="fas fa-check mr-2"></i>¡Enviado!</>
          ) : (
            <><i className="fas fa-paper-plane mr-2"></i>Enviar Mensaje</>
          )}
        </button>
      </form>
    </div>
  );
}