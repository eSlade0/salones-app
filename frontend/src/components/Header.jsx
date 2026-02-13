import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useContext } from "react";
import logo from "../assets/logo.png";
import { AuthContext } from "../contexts/AuthContext";

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // 🔹 Determinar si una ruta está activa
  const isActive = (path) => location.pathname === path;

  // 🔹 Estilos base para links
  const linkBaseClass = "px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200";
  const activeClass = "text-emerald-600 border-b-2 border-emerald-600";
  const inactiveClass = "text-gray-700 hover:text-emerald-600 hover:border-b-2 hover:border-emerald-600";

  // 🔹 Determinar ruta según rol del usuario
  const userDestination =
    user?.rol === 1 ? "/admin" : "/perfil";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="bg-white shadow-lg fixed w-full top-0 z-50 border-b border-emerald-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <img
                src={logo}
                alt="Eventum Logo"
                className="h-16 w-auto object-contain"
              />
              <span className="text-3xl font-bold text-emerald-600 tracking-wide">
                Eventum
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <Link
                to="/"
                className={`${linkBaseClass} ${isActive('/') ? activeClass : inactiveClass}`}
              >
                Inicio
              </Link>
              <Link
                to="/salones"
                className={`${linkBaseClass} ${isActive('/salones') ? activeClass : inactiveClass}`}
              >
                Salones
              </Link>

              <Link
                to="/como-funciona"
                className={`${linkBaseClass} ${isActive('/como-funciona') ? activeClass : inactiveClass}`}
              >
                Cómo Funciona
              </Link>
            </div>
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* 🔹 Si es admin, redirige a /admin */}
                <Link
                  to={userDestination}
                  className="text-gray-700 hover:text-emerald-600 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  {user.nombre}
                </Link>

                <button
                  onClick={handleLogout}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-emerald-600 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-emerald-600 hover:bg-gray-100 transition-colors duration-200"
            >
              <i
                className={`fas ${isMenuOpen ? "fa-times" : "fa-bars"} text-lg`}
              ></i>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200">
              <Link
                to="/"
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                  isActive('/') ? 'text-emerald-600 bg-emerald-50' : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <i className="fas fa-home mr-3"></i>
                Inicio
              </Link>
              <Link
                to="/salones"
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                  isActive('/salones') ? 'text-emerald-600 bg-emerald-50' : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <i className="fas fa-building mr-3"></i>
                Salones
              </Link>
              
              <Link
                to="/como-funciona"
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                  isActive('/como-funciona') ? 'text-emerald-600 bg-emerald-50' : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <i className="fas fa-info-circle mr-3"></i>
                Cómo Funciona
              </Link>

              {/* Mobile Auth Section */}
              <div className="border-t border-gray-200 pt-4 mt-4">
                {user ? (
                  <>
                    {/* 🔹 También aquí redirige según rol */}
                    <Link
                      to={userDestination}
                      className="text-gray-700 hover:text-emerald-600 hover:bg-gray-50 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="fas fa-user mr-3"></i>
                      {user.nombre}
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="bg-emerald-600 text-white block px-3 py-2 rounded-md text-base font-medium mt-2 text-center hover:bg-emerald-700 transition-colors duration-200"
                    >
                      <i className="fas fa-sign-out-alt mr-3"></i>
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="text-gray-700 hover:text-emerald-600 hover:bg-gray-50 block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="fas fa-sign-in-alt mr-3"></i>
                      Iniciar Sesión
                    </Link>
                    <Link
                      to="/register"
                      className="bg-emerald-600 text-white block px-3 py-2 rounded-md text-base font-medium mt-2 text-center hover:bg-emerald-700 transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="fas fa-user-plus mr-3"></i>
                      Registrarse
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Header;
