// src/pages/LoginPage.jsx
import { FaEnvelope, FaLock, FaGoogle, FaFacebookF, FaSignInAlt } from "react-icons/fa";
import Layout from "../components/Layout.jsx"; // asegúrate de la ruta

const LoginPage = () => {
  return (
    <Layout hideHeaderFooter={true}>
      <div className="relative min-h-screen flex items-center justify-center">
        {/* Fondo con degradado y círculos decorativos */}
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-green-50"></div>

          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
            <div
              className="absolute bottom-20 right-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"
              style={{ animationDelay: "2s" }}
            ></div>
          </div>
        </div>

        {/* Contenedor principal */}
        <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
          {/* Icono */}
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 flex items-center justify-center bg-emerald-600 text-white rounded-full">
              <FaSignInAlt size={20} />
            </div>
          </div>

          {/* Título */}
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
            Iniciar sesión
          </h2>
          <p className="text-center text-sm text-gray-500 mb-6">
            ¿No tenés cuenta?{" "}
            <a href="/register" className="text-emerald-600 hover:underline">
              Regístrate gratis aquí
            </a>
          </p>

          {/* Formulario */}
          <form className="space-y-5">
            {/* Email */}
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <FaEnvelope />
              </span>
              <input
                type="email"
                placeholder="tu@email.com"
                className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {/* Contraseña */}
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <FaLock />
              </span>
              <input
                type="password"
                placeholder="Tu contraseña"
                className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {/* Recordarme y contraseña olvidada */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" className="h-4 w-4 text-emerald-600" />
                Recordarme
              </label>
              <a href="#" className="text-emerald-600 hover:underline">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            {/* Botón de login */}
            <button
              type="submit"
              className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-lg hover:bg-emerald-700 transition transform hover:scale-105 shadow-lg"
            >
              Iniciar Sesión
            </button>
          </form>

          {/* Credenciales de prueba */}
          <div className="mt-5 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            <p className="font-medium mb-2">Credenciales de prueba:</p>
            <p>
              Cliente: <span className="font-mono">cliente@demo.com</span>{" "}
              <button className="text-emerald-600 hover:underline">Usar</button>
            </p>
            <p>
              Propietario: <span className="font-mono">propietario@demo.com</span>{" "}
              <button className="text-emerald-600 hover:underline">Usar</button>
            </p>
            <p>
              Contraseña: <span className="font-mono">Demo123!</span>
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center my-5">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="mx-3 text-gray-500 text-sm">O iniciá sesión con</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>

          {/* Botones sociales */}
          <div className="flex gap-3">
            <button className="w-1/2 flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2 hover:bg-gray-50">
              <FaGoogle className="text-red-500" /> Google
            </button>
            <button className="w-1/2 flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2 hover:bg-gray-50">
              <FaFacebookF className="text-blue-600" /> Facebook
            </button>
          </div>

          {/* Soporte */}
          <p className="mt-6 text-center text-sm text-gray-500">
            ¿Problemas para acceder?{" "}
            <a href="#" className="text-emerald-600 hover:underline">
              Contactá soporte
            </a>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default LoginPage;
