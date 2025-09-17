import { useState } from "react";
import Hero from "../components/faq/Hero";
import FAQList from "../components/faq/FAQList";
import ContactSidebar from "../components/faq/ContactSidebar";
import FloatingChat from "../components/faq/FloatingChat";
import { CalendarCheck, Building2, CreditCard, UserCog } from "lucide-react";



// Datos completos de las FAQs
const faqsData = [
  {
    id: 1,
    title: "¿Cómo puedo hacer una reserva?",
    category: "reservas",
    content: "Hacer una reserva es muy simple. Sigue estos pasos:",
    details: [
      "Busca el salón que te guste usando nuestros filtros",
      "Selecciona la fecha y horario disponible",
      "Completa los datos del evento",
      "Revisa el resumen y términos",
      "Realiza el pago seguro",
      "¡Listo! Recibirás confirmación por email"
    ],
    bgClass: "bg-emerald-50"
  },
  {
    id: 2,
    title: "¿Puedo cancelar mi reserva?",
    category: "reservas",
    content: "Sí, puedes cancelar tu reserva según nuestra política:",
    details: [
      { text: "Más de 30 días: Reembolso del 100%", color: "bg-green-500" },
      { text: "15-30 días: Reembolso del 75%", color: "bg-yellow-500" },
      { text: "7-14 días: Reembolso del 50%", color: "bg-orange-500" },
      { text: "Menos de 7 días: Sin reembolso", color: "bg-red-500" }
    ],
    extra: "Para cancelar, ve a 'Mis Reservas' y selecciona 'Cancelar Reserva'.",
    bgClass: "bg-yellow-50"
  },
  {
    id: 3,
    title: "¿Qué incluye el precio de la reserva?",
    category: "reservas",
    content: "El precio base incluye:",
    details: [
      "Uso del salón por las horas contratadas",
      "Mobiliario básico (mesas, sillas)",
      "Servicios básicos (luz, agua, limpieza)",
      "Estacionamiento (cuando esté disponible)"
    ],
    extra: "Servicios adicionales como catering, decoración, sonido o seguridad se cotizan por separado.",
    bgClass: "bg-blue-50"
  },
  {
    id: 4,
    title: "¿Qué necesito para publicar mi salón?",
    category: "publicar",
    content: "",
    sections: [
      {
        title: "📋 Documentación",
        items: [
          "Habilitación municipal vigente",
          "Seguro de responsabilidad civil",
          "Certificado de bomberos (si aplica)"
        ]
      },
      {
        title: "📸 Contenido",
        items: [
          "Mínimo 10 fotos profesionales",
          "Descripción detallada del espacio",
          "Capacidad máxima",
          "Precios y disponibilidad"
        ]
      }
    ],
    bgClass: "bg-purple-50"
  },
  {
    id: 5,
    title: "¿Cuánto cuesta publicar en Eventum?",
    category: "publicar",
    content: "¡GRATIS! Publicar tu salón no tiene costo",
    details: [
      "Sin costos de publicación",
      "Sin mensualidades",
      "Solo pagas cuando generas ingresos",
      "Cobramos después de que recibas tu pago"
    ],
    extra: "Solo cobramos una comisión del 8% sobre cada reserva confirmada.",
    bgClass: "bg-green-50"
  },
  {
    id: 6,
    title: "¿Qué métodos de pago aceptan?",
    category: "pagos",
    content: "",
    sections: [
      {
        title: "Tarjetas",
        icon: "fas fa-credit-card text-indigo-600 mr-2",
        items: [
          "Visa, Mastercard, American Express",
          "Hasta 12 cuotas sin interés",
          "Tarjetas de débito"
        ]
      },
      {
        title: "Digital",
        icon: "fas fa-mobile-alt text-indigo-600 mr-2",
        items: [
          "Transferencia bancaria",
          "Mercado Pago",
          "Billeteras digitales"
        ]
      }
    ],
    extra: "Todos los pagos son procesados de forma segura",
    bgClass: "bg-indigo-50"
  },
  {
    id: 7,
    title: "¿Cómo cambio mi contraseña?",
    category: "cuenta",
    content: "Para cambiar tu contraseña:",
    details: [
      "Ve a tu Panel de Usuario",
      "Haz clic en Configuración",
      "Selecciona Cambiar Contraseña",
      "Ingresa tu contraseña actual",
      "Escribe tu nueva contraseña (mínimo 8 caracteres)",
      "Confirma los cambios"
    ],
    extra: "Si olvidaste tu contraseña, usa la opción '¿Olvidaste tu contraseña?' en el login.",
    bgClass: "bg-orange-50"
  },
  {
    id: 8,
    title: "¿Cómo actualizo mi información personal?",
    category: "cuenta",
    content: "Puedes actualizar tu información en cualquier momento:",
    details: [
      "Accede a tu Panel de Usuario",
      "Ve a la sección Mi Perfil",
      "Edita los campos que necesites cambiar",
      "Guarda los cambios"
    ],
    extra: "Nota: Algunos cambios pueden requerir verificación por email.",
    bgClass: "bg-teal-50"
  }
];

export default function FAQPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  return (
    <div className="min-h-screen bg-gray-50">
      <Hero searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Categorías */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            ¿Qué necesitas saber?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Tarjeta de categoría Reservas */}
            <div 
              className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
              onClick={() => setSelectedCategory("reservas")}
            >
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarCheck className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Reservas</h3>
              <p className="text-gray-600 text-sm">Cómo reservar, modificar y cancelar</p>
            </div>
            
            {/* Tarjeta de categoría Publicar */}
            <div 
              className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
              onClick={() => setSelectedCategory("publicar")}
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Publicar Salón</h3>
              <p className="text-gray-600 text-sm">Guía para propietarios</p>
            </div>
            
            {/* Tarjeta de categoría Pagos */}
            <div 
              className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
              onClick={() => setSelectedCategory("pagos")}
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Pagos</h3>
              <p className="text-gray-600 text-sm">Métodos y facturación</p>
            </div>
            
            {/* Tarjeta de categoría Cuenta */}
            <div 
              className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
              onClick={() => setSelectedCategory("cuenta")}
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserCog className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Mi Cuenta</h3>
              <p className="text-gray-600 text-sm">Perfil y configuración</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* FAQ Section */}
          <div className="lg:col-span-2">
            <FAQList 
              faqs={faqsData} 
              searchTerm={searchTerm} 
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
            />
          </div>

          {/* Contact Sidebar */}
          <div className="lg:col-span-1">
            <ContactSidebar />
          </div>
        </div>
      </div>

      <FloatingChat />
    </div>
  );
}