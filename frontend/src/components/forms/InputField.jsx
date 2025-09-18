import { 
  FaUser, 
  FaEnvelope, 
  FaLock, 
  FaPhone, 
  FaCalendarAlt, 
  FaHome, 
  FaIdCard
} from "react-icons/fa";

const icons = {
  user: <FaUser className="text-gray-400" />,
  envelope: <FaEnvelope className="text-gray-400" />,
  lock: <FaLock className="text-gray-400" />,
  phone: <FaPhone className="text-gray-400" />,
  calendar: <FaCalendarAlt className="text-gray-400" />, // ✅ Fecha de nacimiento
  home: <FaHome className="text-gray-400" />,           // ✅ Dirección  
  "id-card": <FaIdCard className="text-gray-400" />,   // ✅ DNI
};

export default function InputField({
  id,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  icon,
  error,
  required = true, // ✅ Hacer configurable
}) {
  return (
    <div className="mb-3">
      {/* Input con ícono */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {icons[icon]}
        </div>
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          value={value}
          onChange={onChange}
          className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none
            focus:ring-2 transition-colors duration-200
            ${error
              ? "border-red-500 focus:ring-red-500 focus:border-red-500"
              : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
            }`}
          placeholder={placeholder}
        />
      </div>
      {/* Mensaje de error con altura fija */}
      <div className="h-4 mt-1 pl-1">
        {error && <p className="text-red-500 text-xs">{error}</p>}
      </div>
    </div>
  );
}