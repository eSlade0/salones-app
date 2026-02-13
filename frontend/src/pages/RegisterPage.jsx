import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRegister } from "../hooks/useRegister";
import { useValidation } from "../hooks/useValidation";
import InputField from "../components/forms/InputField";
import { FaUser, FaBuilding } from "react-icons/fa";
import BackButton from "../components/BackButton";
import ReCAPTCHA from "react-google-recaptcha";
import Swal from "sweetalert2";

function Register() {
  const navigate = useNavigate();
  const { handleRegister, loading, error } = useRegister();
  const [recaptchaToken, setRecaptchaToken] = useState(null);

  const [accountType, setAccountType] = useState("cliente");

  // Estado inicial con campos específicos para propietarios
  const [formData, setFormData] = useState({
    // Campos comunes
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    fecha_nacimiento: "",
    direccion: "",
    dni: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
    receiveNews: false,

    // Campos específicos para propietarios (información legal/personal)
    cuit: "", // Como propietario necesita CUIT
    razon_social: "", // Si es empresa
    direccion_comercial: "", // Dirección fiscal/comercial
    foto_dni_frente: null, // Foto del DNI frente
    foto_dni_dorso: null, // Foto del DNI dorso
  });

  // Hook de validación pasando el tipo de cuenta
  const { errors, validateField, validateForm } = useValidation(formData, accountType);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    let newValue;

    if (type === "checkbox") {
      newValue = checked;
    } else if (type === "file") {
      newValue = files[0] || null;
    } else {
      newValue = value;
    }

    setFormData((prev) => {
      const updated = { ...prev, [name]: newValue };
      validateField(name, newValue, updated);
      return updated;
    });
  };

  // Limpiar campos específicos cuando cambia el tipo de cuenta
  const handleAccountTypeChange = (type) => {
    setAccountType(type);

    if (type === "cliente") {
      // Limpiar campos de propietario
      setFormData(prev => ({
        ...prev,
        cuit: "",
        razon_social: "",
        direccion_comercial: "",
        foto_dni_frente: null,
        foto_dni_dorso: null,
      }));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm(formData)) return;

    if (!recaptchaToken) {
      Swal.fire({
        icon: "warning",
        title: "Atención",
        text: "Por favor completa el captcha para continuar.",
      });
      return;
    }

    try {
      // Filtrar datos según el tipo de cuenta
      const dataToSend = accountType === "cliente"
        ? {
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          telefono: formData.telefono,
          fecha_nacimiento: formData.fecha_nacimiento,
          direccion: formData.direccion,
          dni: formData.dni,
          password: formData.password,
          tipo: accountType,
          receiveNews: formData.receiveNews,
          recaptchaToken // Token de captcha
        }
        : {
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          telefono: formData.telefono,
          fecha_nacimiento: formData.fecha_nacimiento,
          direccion: formData.direccion,
          dni: formData.dni,
          cuit: formData.cuit,
          razon_social: formData.razon_social,
          direccion_comercial: formData.direccion_comercial,
          foto_dni_frente: formData.foto_dni_frente,
          foto_dni_dorso: formData.foto_dni_dorso,
          password: formData.password,
          tipo: accountType,
          receiveNews: formData.receiveNews,
          recaptchaToken // Token de captcha
        };

      await handleRegister(dataToSend);

      Swal.fire({
        icon: "success",
        title: "¡Registro exitoso! 🎉",
        text: "Redirigiendo a iniciar sesión...",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });

      setTimeout(() => {
        navigate("/login");
      }, 2000);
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
    <div className="min-h-[calc(100vh-64px)] relative flex items-center justify-center py-10">
      {/* Fondo decorativo */}
      <div className="absolute inset-0 z-0">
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

      {/* Formulario - Ancho dinámico */}
      <form
        onSubmit={onSubmit}
        className={`relative z-10 bg-white p-10 rounded-2xl shadow-xl w-full transition-all duration-300 ${accountType === "propietario" ? "max-w-4xl" : "max-w-lg"
          }`}
      >
        <h2 className="text-3xl font-bold mb-6 text-emerald-600 text-center">
          Crear cuenta
        </h2>

        {/* Selector de cuenta */}
        <div className="flex gap-6 mb-8 justify-center">
          <button
            type="button"
            onClick={() => handleAccountTypeChange("cliente")}
            className={`flex flex-col items-center justify-center gap-2 w-40 p-5 rounded-xl border font-medium transition 
              ${accountType === "cliente"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-emerald-600 border-emerald-600 hover:bg-emerald-50"
              }`}
          >
            <FaUser className="text-3xl" />
            <span>Cliente</span>
          </button>

          <button
            type="button"
            onClick={() => handleAccountTypeChange("propietario")}
            className={`flex flex-col items-center justify-center gap-2 w-40 p-5 rounded-xl border font-medium transition 
              ${accountType === "propietario"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-emerald-600 border-emerald-600 hover:bg-emerald-50"
              }`}
          >
            <FaBuilding className="text-3xl" />
            <span>Propietario</span>
          </button>
        </div>

        {/* Layout responsive: 2 columnas solo para propietarios */}
        <div className={`${accountType === "propietario" ? "grid md:grid-cols-2 gap-8" : ""}`}>

          {/* COLUMNA IZQUIERDA - Información Personal */}
          <div className="space-y-5">
            {accountType === "propietario" && (
              <h3 className="text-lg font-semibold text-emerald-700 border-b border-emerald-200 pb-2">
                Información Personal
              </h3>
            )}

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

            <InputField
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Dirección personal"
              icon="home"
              error={errors.direccion}
            />

            <InputField
              id="dni"
              name="dni"
              value={formData.dni}
              onChange={handleChange}
              placeholder="DNI"
              icon="id-card"
              error={errors.dni}
            />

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
              La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.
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

          {/* COLUMNA DERECHA - Información Legal/Comercial (solo propietarios) */}
          {accountType === "propietario" && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-emerald-700 border-b border-emerald-200 pb-2">
                Información Legal/Comercial
              </h3>

              <InputField
                id="cuit"
                name="cuit"
                value={formData.cuit}
                onChange={handleChange}
                placeholder="CUIT (11 dígitos)"
                icon="file-alt"
                error={errors.cuit}
              />

              <InputField
                id="razon_social"
                name="razon_social"
                value={formData.razon_social}
                onChange={handleChange}
                placeholder="Razón social (ej: Salones El Jardín S.R.L.)"
                icon="building"
                error={errors.razon_social}
                required={false}
              />
              <p className="text-xs text-gray-500 -mt-3 mb-3">
                Opcional: Solo si tienes empresa registrada
              </p>

              <InputField
                id="direccion_comercial"
                name="direccion_comercial"
                value={formData.direccion_comercial}
                onChange={handleChange}
                placeholder="Dirección comercial/fiscal"
                icon="map-marker"
                error={errors.direccion_comercial}
              />
              <p className="text-xs text-gray-500 -mt-3 mb-3">
                Dirección registrada ante AFIP para tu actividad comercial
              </p>

              {/* Campos para fotos del DNI */}
              <div className="space-y-4">
                <h4 className="font-semibold text-emerald-700 text-sm">
                  📷 Verificación de identidad
                </h4>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Foto del DNI (frente) *
                  </label>
                  <input
                    id="foto_dni_frente"
                    name="foto_dni_frente"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                  />
                  {formData.foto_dni_frente && (
                    <p className="text-xs text-green-600 mt-1">
                      ✅ {formData.foto_dni_frente.name}
                    </p>
                  )}
                  {errors.foto_dni_frente && (
                    <p className="text-red-500 text-xs mt-1">{errors.foto_dni_frente}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Foto del DNI (dorso) *
                  </label>
                  <input
                    id="foto_dni_dorso"
                    name="foto_dni_dorso"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                  />
                  {formData.foto_dni_dorso && (
                    <p className="text-xs text-green-600 mt-1">
                      ✅ {formData.foto_dni_dorso.name}
                    </p>
                  )}
                  {errors.foto_dni_dorso && (
                    <p className="text-red-500 text-xs mt-1">{errors.foto_dni_dorso}</p>
                  )}
                </div>
              </div>

              <div className="bg-emerald-50 p-4 rounded-lg">
                <h4 className="font-semibold text-emerald-700 text-sm mb-2">
                  ℹ️ Información importante
                </h4>
                <p className="text-xs text-emerald-600">
                  Después del registro podrás completar la información de tus salones,
                  servicios, precios y disponibilidad desde tu panel de control.
                </p>
              </div>
            </div>
          )}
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

        <div className="flex justify-center my-4">
          <ReCAPTCHA
            sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
            onChange={setRecaptchaToken}
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 text-white py-3 px-4 rounded-xl mt-8 hover:bg-emerald-700 transition disabled:opacity-50"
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