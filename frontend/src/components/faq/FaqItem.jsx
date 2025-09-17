import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function FAQItem({ faq }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="faq-item bg-white rounded-lg shadow-md p-6" data-category={faq.category}>
      <button 
        className="w-full text-left focus:outline-none" 
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">{faq.title}</h3>
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-emerald-600 transition-transform duration-300" />
          ) : (
            <ChevronDown className="w-5 h-5 text-emerald-600 transition-transform duration-300" />
          )}
        </div>
      </button>
      
      <div className={`faq-content mt-4 overflow-hidden transition-all duration-400 ${isOpen ? 'max-h-screen' : 'max-h-0'}`}>
        <div className={`p-6 rounded-lg ${faq.bgClass}`}>
          {faq.content && (
            <p className="text-gray-700 leading-relaxed mb-4">{faq.content}</p>
          )}
          
          {/* Renderizar detalles simples */}
          {faq.details && Array.isArray(faq.details) && faq.details[0] && typeof faq.details[0] === 'string' && (
            <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
              {faq.details.map((detail, index) => (
                <li key={index}>{detail}</li>
              ))}
            </ul>
          )}
          
          {/* Renderizar detalles con colores */}
          {faq.details && Array.isArray(faq.details) && faq.details[0] && typeof faq.details[0] === 'object' && (
            <div className="space-y-3 mb-4">
              {faq.details.map((detail, index) => (
                <div key={index} className="flex items-center">
                  <div className={`w-3 h-3 ${detail.color} rounded-full mr-3`}></div>
                  <span className="text-gray-700">{detail.text}</span>
                </div>
              ))}
            </div>
          )}
          
          {/* Renderizar secciones */}
          {faq.sections && (
            <div className={`grid grid-cols-1 ${faq.sections.length > 1 ? 'md:grid-cols-2' : ''} gap-6 mb-4`}>
              {faq.sections.map((section, index) => (
                <div key={index}>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                    {section.icon && <i className={section.icon}></i>}
                    <span>{section.title}</span>
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {section.items.map((item, itemIndex) => (
                      <li key={itemIndex}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          
          {faq.extra && (
            <p className="text-gray-700 mt-4">{faq.extra}</p>
          )}
        </div>
      </div>
    </div>
  );
}
