import { Phone, Mail, HelpCircle } from "lucide-react";

export default function ContactSidebar() {
  return (
    <div className="sticky top-8 space-y-6">
      {/* Información Útil */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl shadow-lg p-6 border border-emerald-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
            <HelpCircle className="w-6 h-6 text-white" />
          </div>
          <h4 className="text-lg font-semibold text-gray-900">¿No encontraste tu respuesta?</h4>
        </div>
        <p className="text-gray-700 text-sm mb-4">
          Si tienes una pregunta específica, desplázate hacia abajo para enviarla.
          Nuestro equipo te responderá por email a la brevedad.
        </p>
        <div className="bg-white/60 rounded-lg p-3 border border-emerald-200">
          <p className="text-xs text-gray-600">
            💡 <strong>Tip:</strong> Usa el buscador para encontrar respuestas rápidamente
          </p>
        </div>
      </div>

      {/* Contact Info */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Otras formas de contacto</h4>
        <div className="space-y-4">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
              <Phone className="text-emerald-600 w-5 h-5" />
            </div>
            <div>
              <div className="font-medium text-gray-900">Teléfono</div>
              <div className="text-gray-600">+54 11 1234-5678</div>
            </div>
          </div>

          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <Mail className="text-blue-600 w-5 h-5" />
            </div>
            <div>
              <div className="font-medium text-gray-900">Email</div>
              <a 
                href="https://mail.google.com/mail/?view=cm&fs=1&to=soporte@eventum.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-emerald-500 transition-colors"
                title="Abrir en Gmail"
              >
                soporte@eventum.com
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Horarios de Atención */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Horarios de atención</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Lunes a Viernes</span>
            <span className="font-medium text-gray-900">9:00 - 18:00</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Sábados</span>
            <span className="font-medium text-gray-900">10:00 - 14:00</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Domingos</span>
            <span className="font-medium text-gray-900">Cerrado</span>
          </div>
        </div>
      </div>
    </div>
  );
}