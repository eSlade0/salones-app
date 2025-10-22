import { useState } from "react";
import { AlertCircle, FileText, ChevronDown } from "lucide-react";

export default function PoliticasNormas({ salon }) {
  const [expandedSections, setExpandedSections] = useState({ 
    politica: false, 
    normas: false 
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Si no hay políticas ni normas, no mostrar nada
  if (!salon.politica_cancelacion && !salon.normas_salon) {
    return null;
  }

  return (
    <section className="my-6">
      <h2 className="text-2xl font-semibold mb-4">Políticas y Normas</h2>
      
      <div className="space-y-4">
        {salon.politica_cancelacion && (
          <div className="border-l-4 border-blue-500 bg-blue-50 rounded overflow-hidden">
            <button
              onClick={() => toggleSection('politica')}
              className="w-full p-4 text-left hover:bg-blue-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
              aria-expanded={expandedSections.politica}
              aria-controls="politica-content"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <h3 className="font-semibold text-blue-900">Política de Cancelación</h3>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 text-blue-600 transition-transform duration-200 ${
                    expandedSections.politica ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>
            <div
              id="politica-content"
              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                expandedSections.politica ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="px-4 pb-4">
                <p className="text-sm text-blue-800 whitespace-pre-line">
                  {salon.politica_cancelacion}
                </p>
              </div>
            </div>
          </div>
        )}

        {salon.normas_salon && (
          <div className="border-l-4 border-amber-500 bg-amber-50 rounded overflow-hidden">
            <button
              onClick={() => toggleSection('normas')}
              className="w-full p-4 text-left hover:bg-amber-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-inset"
              aria-expanded={expandedSections.normas}
              aria-controls="normas-content"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <h3 className="font-semibold text-amber-900">Normas del Salón</h3>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 text-amber-600 transition-transform duration-200 ${
                    expandedSections.normas ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>
            <div
              id="normas-content"
              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                expandedSections.normas ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="px-4 pb-4">
                <p className="text-sm text-amber-800 whitespace-pre-line">
                  {salon.normas_salon}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
