import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

export default function FAQItem({ title, children, category }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="faq-item bg-white rounded-lg shadow-md p-6" data-category={category}>
      <button
        className="w-full text-left focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <FaChevronDown
            className={`text-emerald-600 transform transition-transform duration-300 ${isOpen ? "rotate-180" : "rotate-0"}`}
          />
        </div>
      </button>
      <div className={`faq-content mt-4 ${isOpen ? "max-h-96" : "max-h-0 overflow-hidden transition-all duration-400"}`}>
        {children}
      </div>
    </div>
  );
}
