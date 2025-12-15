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


         
        </div>
      </div>
    </Layout>
  );
}
