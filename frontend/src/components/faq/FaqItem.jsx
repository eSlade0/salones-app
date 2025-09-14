// src/components/FaqItem.jsx
import { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

const FaqItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center py-4 text-left focus:outline-none"
      >
        <span className="text-gray-800 font-medium">{question}</span>
        {isOpen ? (
          <FaChevronUp className="text-emerald-600" />
        ) : (
          <FaChevronDown className="text-emerald-600" />
        )}
      </button>
      {isOpen && (
        <p className="text-gray-600 pb-4">{answer}</p>
      )}
    </div>
  );
};

export default FaqItem;
