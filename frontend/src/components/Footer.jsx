import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <Link to="" className="inline-flex items-center space-x-3 mb-6">
              <img 
                src={logo} 
                alt="Eventum Logo" 
                className="w-16 h-16 object-contain"
              />
              <span className="text-2xl font-bold text-emerald-400">Eventum</span>
            </Link>
            
            <p className="text-gray-400 mb-6 leading-relaxed">
              La plataforma líder para encontrar y reservar salones de eventos en Argentina. 
              Conectamos tus sueños con los espacios más increíbles.
            </p>
            
            {/* Social Media */}
            <div className="flex space-x-4">
              <a 
                href="https://facebook.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-emerald-600 transition-all duration-200 transform hover:scale-110"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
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
                  Contáctanos
                </Link>
              </li>
            </ul>

            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center text-gray-400">
                <i className="fas fa-phone mr-3 text-emerald-400"></i>
                <span className="text-sm">+54 3834563430</span>
              </div>
              <div className="flex items-center text-gray-400">
                <i className="fas fa-envelope mr-3 text-emerald-400"></i>
                <span className="text-sm">eventum@gmail.com</span>
              </div>
              <div className="flex items-start text-gray-400">
                <i className="fas fa-map-marker-alt mr-3 text-emerald-400 mt-1"></i>
                <span className="text-sm">Catamarca, Argentina</span>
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