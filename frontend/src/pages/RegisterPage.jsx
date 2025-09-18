import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRegister } from "../hooks/useRegister";
import { useValidation } from "../hooks/useValidation";
import InputField from "../components/forms/InputField";
import { FaUser, FaBuilding } from "react-icons/fa";
import BackButton from "../components/BackButton"; // 👈 importar el botón
import Swal from "sweetalert2";

function Register() {
  const navigate = useNavigate();
  const { handleRegister, loading, error } = useRegister();

  const [accountType, setAccountType] = useState("cliente");
  const [formData, setFormData] = useState({
  nombre: "",
  apellido: "",
  email: "",
  telefono: "",
  fecha_nacimiento: "",
  direccion: "",
  dni: "",
  // ❌ Quitar avatar_url del registro
  password: "",
  confirmPassword: "",
  acceptTerms: false,
  receiveNews: false,
});

  // Hook de validación
  const { errors, validateField, validateForm } = useValidation(formData);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;

    setFormData((prev) => {
      const updated = { ...prev, [name]: newValue };
      validateField(name, newValue, updated);
      return updated;
    });
  };

   const onSubmit = async (e) => {
  e.preventDefault();
  if (!validateForm(formData)) return;

  try {
    await handleRegister({ ...formData, tipo: accountType });

    Swal.fire({
      icon: "success",
      title: "¡Registro exitoso! 🎉",
      text: "Redirigiendo a iniciar sesión...",
      showConfirmButton: false, // ❌ no muestra botón
      timer: 2000,              // ⏳ desaparece en 2 segundos
      timerProgressBar: true,
    });

    setTimeout(() => {
      navigate("/login");
    }, 2000); // mismo tiempo que el timer
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: err.message,
      confirmButtonText: "Intentar de nuevo",
    });
  }
};

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      {/* Fondo decorativo */}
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

      {/* Botón volver */}
      <BackButton to="/" />

      {/* Formulario */}
      <form
        onSubmit={onSubmit}
        className="relative z-10 bg-white p-10 rounded-2xl shadow-xl w-full max-w-lg"
      >
        <h2 className="text-3xl font-bold mb-6 text-emerald-600 text-center">
          Crear cuenta
        </h2>

        {/* Selector de cuenta */}
        <div className="flex gap-6 mb-8 justify-center">
          <button
            type="button"
            onClick={() => setAccountType("cliente")}
            className={`flex flex-col items-center justify-center gap-2 w-40 p-5 rounded-xl border font-medium transition 
              ${
                accountType === "cliente"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-emerald-600 border-emerald-600 hover:bg-emerald-50"
              }`}
          >
            <FaUser className="text-3xl" />
            <span>Cliente</span>
          </button>

          <button
            type="button"
            onClick={() => setAccountType("propietario")}
            className={`flex flex-col items-center justify-center gap-2 w-40 p-5 rounded-xl border font-medium transition 
              ${
                accountType === "propietario"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-emerald-600 border-emerald-600 hover:bg-emerald-50"
              }`}
          >
            <FaBuilding className="text-3xl" />
            <span>Propietario</span>
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-5">
  <InputField
    id="nombre"
    name="nombre"
    value={formData.nombre}
    onChange={handleChange}
    placeholder="Nombre"
    icon="user"
    error={errors.nombre}
  />
  <InputField
    id="apellido"
    name="apellido"
    value={formData.apellido}
    onChange={handleChange}
    placeholder="Apellido"
    icon="user"
    error={errors.apellido}
  />
  <InputField
    id="email"
    name="email"
    type="email"
    value={formData.email}
    onChange={handleChange}
    placeholder="Correo electrónico"
    icon="envelope"
    error={errors.email}
  />
  <InputField
    id="telefono"
    name="telefono"
    value={formData.telefono}
    onChange={handleChange}
    placeholder="Teléfono"
    icon="phone"
    error={errors.telefono}
  />
  {/* Nuevo: Fecha de nacimiento */}
  <InputField
    id="fecha_nacimiento"
    name="fecha_nacimiento"
    type="date"
    value={formData.fecha_nacimiento}
    onChange={handleChange}
    placeholder="Fecha de nacimiento"
    icon="calendar"
    error={errors.fecha_nacimiento}
  />
  {/* Nuevo: Dirección */}
  <InputField
    id="direccion"
    name="direccion"
    value={formData.direccion}
    onChange={handleChange}
    placeholder="Dirección"
    icon="home"
    error={errors.direccion}
  />
  {/* Nuevo: DNI */}
  <InputField
    id="dni"
    name="dni"
    value={formData.dni}
    onChange={handleChange}
    placeholder="DNI"
    icon="id-card"
    error={errors.dni}
  />
  {/* Nuevo: Avatar URL (opcional) */}
  

  <InputField
    id="password"
    name="password"
    type="password"
    value={formData.password}
    onChange={handleChange}
    placeholder="Contraseña"
    icon="lock"
    error={errors.password}
  />
  <p className="text-xs text-gray-500 mt-2">
    La contraseña debe tener al menos 8 caracteres, una mayúscula, una
    minúscula y un número.
  </p>
  <InputField
    id="confirmPassword"
    name="confirmPassword"
    type="password"
    value={formData.confirmPassword}
    onChange={handleChange}
    placeholder="Confirmar contraseña"
    icon="lock"
    error={errors.confirmPassword}
  />
</div>


        {/* Checkboxes */}
        <div className="mt-6 space-y-3 text-sm">
          <label className="flex items-center">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={formData.acceptTerms}
              onChange={handleChange}
              className="mr-2"
            />
            Acepto los{" "}
            <a href="#" className="text-emerald-600 font-medium ml-1">
              Términos y Condiciones
            </a>
          </label>
          {/* Mostrar error de términos */}
          {errors.acceptTerms && (
            <p className="text-red-500 text-xs ml-5">{errors.acceptTerms}</p>
          )}
          
          <label className="flex items-center">
            <input
              type="checkbox"
              name="receiveNews"
              checked={formData.receiveNews}
              onChange={handleChange}
              className="mr-2"
            />
            Quiero recibir novedades y ofertas por correo
          </label>
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 text-white py-3 px-4 rounded-xl mt-8 hover:bg-emerald-700 transition"
        >
          {loading ? "Registrando..." : "Crear cuenta"}
        </button>

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

        <p className="text-sm mt-6 text-center">
          ¿Ya tienes una cuenta?{" "}
          <Link to="/login" className="text-emerald-600 font-medium">
            Inicia sesión aquí
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
