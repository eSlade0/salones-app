import ContactForm from "./ContactForm.jsx";
import { Phone, Mail } from "lucide-react";

export default function ContactSidebar() {
  return (
    <div className="sticky top-8 space-y-6">
      <ContactForm />
      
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
              <div className="text-gray-600">soporte@eventum.com</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}