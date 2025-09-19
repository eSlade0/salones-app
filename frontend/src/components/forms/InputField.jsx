import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaCalendarAlt,
  FaHome,
  FaIdCard,
  FaBuilding,
  FaFileAlt,
  FaMapMarkerAlt,
  FaUsers,
  FaClock,
  FaGlobe,
  FaHashtag,
  FaAlignLeft
} from "react-icons/fa";

const icons = {
  user: <FaUser className="text-gray-400" />,
  envelope: <FaEnvelope className="text-gray-400" />,
  lock: <FaLock className="text-gray-400" />,
  phone: <FaPhone className="text-gray-400" />,
  calendar: <FaCalendarAlt className="text-gray-400" />,
  home: <FaHome className="text-gray-400" />,
  "id-card": <FaIdCard className="text-gray-400" />,
  
  // Iconos para propietarios
  building: <FaBuilding className="text-gray-400" />, // nombre_salon, razon_social
  "file-alt": <FaFileAlt className="text-gray-400" />, // cuit
  "map-marker": <FaMapMarkerAlt className="text-gray-400" />, // direccion_salon
  users: <FaUsers className="text-gray-400" />, // capacidad_maxima
  clock: <FaClock className="text-gray-400" />, // horario_atencion
  globe: <FaGlobe className="text-gray-400" />, // sitio_web, redes_sociales
  hashtag: <FaHashtag className="text-gray-400" />, // tipos_evento, servicios
  "align-left": <FaAlignLeft className="text-gray-400" />, // descripcion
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
  required = true,
  as = "input", // Nuevo: permite usar textarea
  rows = 4, // Para textarea
}) {
  const InputComponent = as === "textarea" ? "textarea" : "input";

  return (
    <div className="mb-3">
      {/* Input/Textarea con ícono */}
      <div className="relative">
        <div className="absolute top-3 left-3 flex items-center pointer-events-none">
          {icons[icon]}
        </div>
        <InputComponent
          id={id}
          name={name}
          type={as === "textarea" ? undefined : type}
          required={required}
          value={value}
          onChange={onChange}
          rows={as === "textarea" ? rows : undefined}
          className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none
            focus:ring-2 transition-colors duration-200 resize-none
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