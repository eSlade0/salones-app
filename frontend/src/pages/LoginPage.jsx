import Layout from "../components/Layout";
import LoginForm from "../components/forms/LoginForm";
import { FaSignInAlt } from "react-icons/fa";
import BackButton from "../components/BackButton";

export default function LoginPage() {
  return (
    <Layout hideHeaderFooter={true}>
      <div className="relative min-h-screen flex items-center justify-center">
        {/* Fondo con degradado */}
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-green-50"></div>
        </div>

        {/* Botón volver */}
        <BackButton to="/" />

        {/* Card */}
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
          <LoginForm />

          {/* Divider */}
          <div className="flex items-center my-5">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="mx-3 text-gray-500 text-sm">O iniciá sesión con</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>

          {/* Socials */}
          <div className="flex gap-3">
            <button className="w-1/2 flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2 hover:bg-gray-50">
              Google
            </button>
            <button className="w-1/2 flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2 hover:bg-gray-50">
              Facebook
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
