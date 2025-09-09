export default function useLoginValidation(formData) {
  const errors = {};

  if (!formData.email) {
    errors.email = "Por favor, ingresa tu correo";
  } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
    errors.email = "El correo no es válido";
  }

  if (!formData.password) {
    errors.password = "Por favor, ingresa tu contraseña";
  } else if (formData.password.length < 8) {
    errors.password = "La contraseña debe tener al menos 8 caracteres";
  }

  return errors;
}
