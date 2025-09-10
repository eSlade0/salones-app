// frontend/src/hooks/useLoginValidation.js
export default function useLoginValidation(formData) {
  const errors = {};

  if (!formData.email) {
    errors.email = "Por favor, ingresa tu correo";
  } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
    errors.email = "El correo no es válido";
  }

  if (!formData.password) {
    errors.password = "Por favor, ingresa tu contraseña";
  } else if (formData.password.length < 6) {
    errors.password = "La contraseña debe tener al menos 6 caracteres";
  }

  return errors;
}
