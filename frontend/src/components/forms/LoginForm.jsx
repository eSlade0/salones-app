import { useState, useContext, useRef } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { FaEnvelope, FaLock, FaUserCircle } from "react-icons/fa";
import ReCAPTCHA from "react-google-recaptcha";
import Swal from "sweetalert2";
import { createRoot } from "react-dom/client";
import { useNavigate } from "react-router-dom";
import useLoginValidation from "../../hooks/UseLoginValidation";

export default function LoginForm() {
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const recaptchaRef = useRef();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Limpiar error del campo al escribir
    if (errors[e.target.name]) {
      const newErrors = { ...errors };
      delete newErrors[e.target.name];
      setErrors(newErrors);
    }
  };

  const handleRecaptchaChange = (token) => {
    console.log("Token de reCAPTCHA obtenido:", token); // Debug
    setRecaptchaToken(token);
    if (errors.recaptcha) {
      const newErrors = { ...errors };
      delete newErrors.recaptcha;
      setErrors(newErrors);
    }
  };

  const handleRecaptchaExpired = () => {
    console.log("reCAPTCHA expirado"); // Debug
    setRecaptchaToken(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ✅ Validaciones frontend
      const validationErrors = useLoginValidation(formData);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        setLoading(false);
        return;
      }

      // ✅ Validar reCAPTCHA
      if (!recaptchaToken) {
        setErrors({ recaptcha: "Por favor completa el captcha" });
        setLoading(false);
        return;
      }

      console.log("Enviando datos:", {
        ...formData,
        recaptchaToken: recaptchaToken.substring(0, 20) + "..." // Solo para debug
      });

      // ✅ Intentar login con reCAPTCHA
      const data = await login({
        email: formData.email,
        password: formData.password,
        recaptchaToken: recaptchaToken
      });

      console.log("Respuesta recibida:", data); // Debug

      // Verificar si hay error
      if (data.error) {
        if (data.error === "Cuenta suspendida") {
          Swal.fire({
            icon: 'error',
            title: 'Cuenta Suspendida',
            html: `
              <div class="text-left">
                <p class="mb-2">Tu cuenta ha sido suspendida por violar nuestros términos.</p>
                <p class="mb-1"><strong>Razón:</strong> ${data.reason || 'No especificada'}</p>
                <p><strong>Disponible nuevamente:</strong> ${
                  data.endDate === 'permanente' 
                    ? '<span class="text-red-600 font-bold">Nunca (Suspensión Permanente)</span>' 
                    : new Date(data.endDate).toLocaleDateString() + ' ' + new Date(data.endDate).toLocaleTimeString()
                }</p>
              </div>
            `,
            confirmButtonText: 'Entendido',
            customClass: {
              popup: 'rounded-2xl',
              confirmButton: 'bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-semibold shadow-md'
            },
            buttonsStyling: false,
          });
          setLoading(false);
          return;
        }

        const backendErrors = {};
        
        if (data.error.includes("Usuario") || data.error.includes("email")) {
          backendErrors.email = data.error;
        } else if (data.error.includes("Contraseña") || data.error.includes("contraseña")) {
          backendErrors.password = data.error;
        } else if (data.error.includes("reCAPTCHA") || data.error.includes("captcha")) {
          backendErrors.recaptcha = data.error;
        } else {
          backendErrors.general = data.error;
        }

        setErrors(backendErrors);

        // Resetear reCAPTCHA en caso de error
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
          setRecaptchaToken(null);
        }
      } else if (data.token && data.user) {
        // ✅ Login exitoso
        Swal.fire({
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "rgba(209,250,229,0.95)",
          color: "#065f46",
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
                  ¡Bienvenido, {data.user.nombre}!
                </span>
              </div>
            );
          },
        });

        navigate("/");
      }
    } catch (error) {
      console.error("Error en handleSubmit:", error);
      setErrors({ general: "Error al iniciar sesión. Intenta nuevamente." });
      
      // Resetear reCAPTCHA en caso de error
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
        setRecaptchaToken(null);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Error general */}
      {errors.general && (
        <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
          {errors.general}
        </div>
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
          disabled={loading}
          className={`w-full pl-10 p-3 border rounded-lg focus:ring-2 outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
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
          disabled={loading}
          className={`w-full pl-10 p-3 border rounded-lg focus:ring-2 outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
            errors.password
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-300 focus:ring-emerald-500"
          }`}
        />
        {errors.password && (
          <p className="text-red-500 text-sm mt-1">{errors.password}</p>
        )}
      </div>

      {/* ReCAPTCHA */}
      <div className="flex flex-col items-center">
        <ReCAPTCHA
          ref={recaptchaRef}
          sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
          onChange={handleRecaptchaChange}
          onExpired={handleRecaptchaExpired}
          onErrored={() => {
            console.error("Error en reCAPTCHA");
            setRecaptchaToken(null);
          }}
        />
        {errors.recaptcha && (
          <p className="text-red-500 text-sm mt-2">{errors.recaptcha}</p>
        )}
      </div>

      {/* Botón */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-lg hover:bg-emerald-700 transition transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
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
