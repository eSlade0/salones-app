import { FaPhoneAlt, FaEnvelope, FaWhatsapp } from "react-icons/fa";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { mensajesApi } from "../../api/mensajesApi";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../hooks/useToast";
import Toast from "../Toast";

export default function ContactoDirecto({ salon }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const mensajeTextareaRef = useState(null);

  const handleEnviarMensaje = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!mensaje.trim()) {
      showToast('Por favor, escribe un mensaje', 'warning');
      return;
    }

    try {
      setEnviando(true);
      const response = await mensajesApi.iniciarConversacion(salon.id, mensaje);
      
      // Mostrar mensaje de éxito
      showToast('Mensaje enviado exitosamente! El propietario te responderá pronto.', 'success');
      setMensaje('');
      setMostrarModal(false);
      
      // Opcional: Recargar la página para que aparezca el chat bubble con la nueva conversación
      // window.location.reload();
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      showToast(error.message || 'Error al enviar el mensaje. Por favor, intenta nuevamente.', 'error');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <div className="p-5 border rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-3">Contacto directo</h2>
        <p className="text-gray-600 text-sm mb-4">¿Te interesa reservar o pedir más información?</p>

        <div className="space-y-3">
          <button
            onClick={() => setMostrarModal(true)}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <MessageCircle className="w-5 h-5" /> Enviar mensaje
          </button>

          <a
            href="tel:+541123456789"
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
          >
            <FaPhoneAlt /> Llamar
          </a>

          <a
            href="mailto:info@salonelegance.com"
            className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition"
          >
            <FaEnvelope /> Enviar Email
          </a>

          <a
            href="https://wa.me/541123456789"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
          >
            <FaWhatsapp /> WhatsApp
          </a>
        </div>
      </div>

      {/* Modal de mensaje */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Enviar mensaje al propietario</h3>
            <p className="text-gray-600 text-sm mb-4">
              Escribe tu consulta y el propietario del salón te responderá pronto.
            </p>
            
            <textarea
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              onKeyDown={(e) => {
                // Prevenir que Enter envíe el formulario y cause deselección
                if (e.key === 'Enter' && e.shiftKey) {
                  return; // Permitir nueva línea con Shift+Enter
                }
              }}
              placeholder="Escribe tu mensaje aquí..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              rows="5"
            />
            
            <div className="flex space-x-3 mt-4">
              <button
                onClick={() => {
                  setMostrarModal(false);
                  setMensaje('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleEnviarMensaje}
                disabled={enviando || !mensaje.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {enviando ? 'Enviando...' : 'Enviar'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Toast de notificaciones */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
          duration={toast.duration || 3000}
        />
      )}
    </>
  );
}
