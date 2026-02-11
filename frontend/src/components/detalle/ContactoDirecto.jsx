import { FaPhoneAlt, FaEnvelope, FaWhatsapp } from "react-icons/fa";
import { MessageCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useChat } from "../../contexts/ChatContext";
import { useNavigate } from "react-router-dom";

export default function ContactoDirecto({ salon }) {
  const { user } = useAuth();
  const { openChat } = useChat();
  const navigate = useNavigate();

  const handleEnviarMensaje = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Abrir el chat bubble con este salón
    openChat(salon.id, null, salon);
  };

  return (
    <div className="p-5 border rounded-xl shadow-md bg-gradient-to-br from-white to-blue-50/30">
      <h2 className="text-xl font-semibold mb-3 text-gray-800">Contacto directo</h2>
      <p className="text-gray-600 text-sm mb-4">¿Te interesa reservar o pedir más información?</p>

      <div className="space-y-3">
        <button
          onClick={handleEnviarMensaje}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-blue-500/50 hover:scale-105 font-medium group"
        >
          <MessageCircle className="w-5 h-5 group-hover:animate-pulse" />
          Enviar mensaje
        </button>
      </div>
    </div>
  );
}

