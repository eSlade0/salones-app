import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRegister } from "../hooks/useRegister";
import InputField from "../components/forms/InputField";

function Register() {
  const navigate = useNavigate();
  const { handleRegister, loading, error } = useRegister();

  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }

    try {
      await handleRegister({
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        telefono: formData.telefono,
        password: formData.password,
      });

      alert("¡Registro exitoso! 🎉");
      navigate("/login");
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-emerald-50">
      <form onSubmit={onSubmit} className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-emerald-600">Crea tu cuenta</h2>

        <InputField id="nombre" name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Tu nombre" icon="fa-user" />
        <InputField id="apellido" name="apellido" value={formData.apellido} onChange={handleChange} placeholder="Tu apellido" icon="fa-user" />
        <InputField id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="tu@email.com" icon="fa-envelope" />
        <InputField id="telefono" name="telefono" value={formData.telefono} onChange={handleChange} placeholder="+54 11 1234-5678" icon="fa-phone" />
        <InputField id="password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="Contraseña" icon="fa-lock" />
        <InputField id="confirmPassword" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="Repite la contraseña" icon="fa-lock" />

        <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white py-2 px-4 rounded-lg mt-4 hover:bg-emerald-700">
          {loading ? "Registrando..." : "Crear cuenta"}
        </button>

        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        <p className="text-sm mt-4 text-center">
          ¿Ya tienes una cuenta?{" "}
          <Link to="/login" className="text-emerald-600 font-medium">Inicia sesión aquí</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
