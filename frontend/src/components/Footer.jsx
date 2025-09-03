import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center space-x-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-calendar-alt text-white text-lg"></i>
              </div>
              <span className="text-2xl font-bold text-emerald-400">Eventum</span>
            </Link>
            
            <p className="text-gray-400 mb-6 leading-relaxed">
              La plataforma líder para encontrar y reservar salones de eventos en Argentina. 
              Conectamos tus sueños con los espacios más increíbles.
            </p>
            
            {/* Social Media */}
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <i className="fab fa-instagram"></i>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <i className="fab fa-twitter"></i>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </div>

          {/* Para Clientes */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-emerald-400">Para Clientes</h4>
            <ul className="space-y-3">
              <li>
                <Link 
                  to="/salones" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-search mr-2 group-hover:text-emerald-400"></i>
                  Buscar Salones
                </Link>
              </li>
              <li>
                <Link 
                  to="/como-funciona" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-info-circle mr-2 group-hover:text-emerald-400"></i>
                  Cómo Funciona
                </Link>
              </li>
              <li>
                <Link 
                  to="/categorias" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-tags mr-2 group-hover:text-emerald-400"></i>
                  Categorías
                </Link>
              </li>
              <li>
                <Link 
                  to="/reservas" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-calendar-check mr-2 group-hover:text-emerald-400"></i>
                  Mis Reservas
                </Link>
              </li>
              <li>
                <Link 
                  to="/favoritos" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-heart mr-2 group-hover:text-emerald-400"></i>
                  Favoritos
                </Link>
              </li>
            </ul>
          </div>

          {/* Para Propietarios */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-emerald-400">Para Propietarios</h4>
            <ul className="space-y-3">
              <li>
                <Link 
                  to="/publicar-salon" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-plus-circle mr-2 group-hover:text-emerald-400"></i>
                  Publicar Salón
                </Link>
              </li>
              <li>
                <Link 
                  to="/dashboard" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-chart-line mr-2 group-hover:text-emerald-400"></i>
                  Panel de Control
                </Link>
              </li>
              <li>
                <Link 
                  to="/comisiones" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-percentage mr-2 group-hover:text-emerald-400"></i>
                  Comisiones
                </Link>
              </li>
              <li>
                <Link 
                  to="/recursos" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-book mr-2 group-hover:text-emerald-400"></i>
                  Recursos
                </Link>
              </li>
              <li>
                <Link 
                  to="/consejos" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-lightbulb mr-2 group-hover:text-emerald-400"></i>
                  Consejos
                </Link>
              </li>
            </ul>
          </div>

          {/* Soporte y Contacto */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-emerald-400">Soporte</h4>
            <ul className="space-y-3 mb-6">
              <li>
                <Link 
                  to="/ayuda" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-question-circle mr-2 group-hover:text-emerald-400"></i>
                  Centro de Ayuda
                </Link>
              </li>
              <li>
                <Link 
                  to="/faq" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-comments mr-2 group-hover:text-emerald-400"></i>
                  Preguntas Frecuentes
                </Link>
              </li>
              <li>
                <Link 
                  to="/contacto" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200 flex items-center group"
                >
                  <i className="fas fa-envelope mr-2 group-hover:text-emerald-400"></i>
                  Contactanos
                </Link>
              </li>
            </ul>

            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center text-gray-400">
                <i className="fas fa-phone mr-3 text-emerald-400"></i>
                <span className="text-sm">+54 11 1234-5678</span>
              </div>
              <div className="flex items-center text-gray-400">
                <i className="fas fa-envelope mr-3 text-emerald-400"></i>
                <span className="text-sm">hola@eventum.com</span>
              </div>
              <div className="flex items-start text-gray-400">
                <i className="fas fa-map-marker-alt mr-3 text-emerald-400 mt-1"></i>
                <span className="text-sm">Buenos Aires, Argentina</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            
            <div className="flex w-full lg:w-auto">
              <div className="flex rounded-lg overflow-hidden bg-gray-800 border border-gray-700">
                <input
                  type="email"
                  placeholder="Tu email aquí..."
                  className="px-4 py-3 bg-transparent text-white placeholder-gray-400 focus:outline-none w-64"
                />
                <button className="bg-emerald-600 text-white px-6 py-3 hover:bg-emerald-700 transition-colors duration-200 font-medium">
                  <i className="fas fa-paper-plane mr-2"></i>
                  Suscribirse
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6 mb-4 md:mb-0">
              <p className="text-gray-400 text-sm">
                &copy; 2024 Eventum. Todos los derechos reservados.
              </p>
              
              <div className="flex space-x-4 text-sm">
                <Link 
                  to="/terminos" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200"
                >
                  Términos y Condiciones
                </Link>
                <Link 
                  to="/privacidad" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200"
                >
                  Política de Privacidad
                </Link>
                <Link 
                  to="/cookies" 
                  className="text-gray-400 hover:text-emerald-400 transition-colors duration-200"
                >
                  Cookies
                </Link>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-gray-400 text-xs">
                <i className="fas fa-shield-alt text-emerald-400 mr-2"></i>
                <span>Pagos Seguros</span>
              </div>
              <div className="flex items-center text-gray-400 text-xs">
                <i className="fas fa-headset text-emerald-400 mr-2"></i>
                <span>Soporte 24/7</span>
              </div>
              <div className="flex items-center text-gray-400 text-xs">
                <i className="fas fa-certificate text-emerald-400 mr-2"></i>
                <span>Verificado</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;