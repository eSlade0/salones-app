import { useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { FaEnvelope, FaLock, FaUserCircle } from "react-icons/fa";
import Swal from "sweetalert2";
import { createRoot } from "react-dom/client";
import { useNavigate } from "react-router-dom";
import useLoginValidation from "../../hooks/UseLoginValidation";

export default function LoginForm() {
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Validaciones frontend
    const validationErrors = useLoginValidation(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // ✅ Intentar login
    const data = await login(formData);

    if (data.error || data.message === "Contraseña incorrecta") {
      const backendErrors = {};
      if (data.error?.includes("Usuario")) backendErrors.email = data.error;
      else if (data.error?.includes("Contraseña"))
        backendErrors.password = data.error;
      else backendErrors.general = data.error || data.message;

      setErrors(backendErrors);
    } else {
      // ✅ Toast moderno de bienvenida
      Swal.fire({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: "rgba(209,250,229,0.95)", // verde suave
        color: "#065f46", // texto verde oscuro
        didOpen: (toast) => {
          const root = createRoot(toast);
          root.render(
            <div
              className="flex items-center gap-3 p-2"
              style={{
                animation: "slideIn 0.5s ease-out",
              }}
            >
              <FaUserCircle style={{ color: "#059669", fontSize: 28 }} />
              <span className="font-semibold">
                Bienvenido, {data.user.nombre}!
              </span>
            </div>
          );
        },
      });

      navigate("/"); // Redirigir al home
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Error general */}
      {errors.general && (
        <p className="text-red-500 text-sm">{errors.general}</p>
      )}

      {/* Email */}
      <div className="relative">
        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
          <FaEnvelope />
        </span>
        <input
          type="email"
          name="email"
          placeholder="tu@email.com"
          value={formData.email}
          onChange={handleChange}
          className={`w-full pl-10 p-3 border rounded-lg focus:ring-2 outline-none ${
            errors.email
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-300 focus:ring-emerald-500"
          }`}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-1">{errors.email}</p>
        )}
      </div>

      {/* Password */}
      <div className="relative">
        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
          <FaLock />
        </span>
        <input
          type="password"
          name="password"
          placeholder="Tu contraseña"
          value={formData.password}
          onChange={handleChange}
          className={`w-full pl-10 p-3 border rounded-lg focus:ring-2 outline-none ${
            errors.password
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-300 focus:ring-emerald-500"
          }`}
        />
        {errors.password && (
          <p className="text-red-500 text-sm mt-1">{errors.password}</p>
        )}
      </div>

      {/* Botón */}
      <button
        type="submit"
        className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-lg hover:bg-emerald-700 transition transform hover:scale-105 shadow-lg"
      >
        Iniciar Sesión
      </button>

      {/* Animación para toast */}
      <style>{`
        @keyframes slideIn {
          0% { transform: translateX(100%); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </form>
  );
}
