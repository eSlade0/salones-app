// src/hooks/useValidation.js
import { useState } from "react";

export function useValidation(initialState) {
  const [errors, setErrors] = useState({});

  // Regex para nombre y apellido:
  // - mínimo 3 letras
  // - permite un solo espacio seguido de más letras
  // - no admite números ni caracteres especiales
  const nameRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]{3,}(?: [A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/;

  const validators = {
    nombre: (value) =>
      !value
        ? "El nombre es obligatorio"
        : !nameRegex.test(value)
        ? "El nombre debe tener al menos 3 letras y no contener números"
        : "",

    apellido: (value) =>
      !value
        ? "El apellido es obligatorio"
        : !nameRegex.test(value)
        ? "El apellido debe tener al menos 3 letras y no contener números"
        : "",

    email: (value) =>
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? "Correo inválido"
        : "",

    telefono: (value) =>
      !/^\d{10,15}$/.test(value)
        ? "Teléfono inválido (10-15 dígitos)"
        : "",

    password: (value) =>
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value)
        ? "Debe tener 8+ caracteres, mayúscula, minúscula y número"
        : "",

    confirmPassword: (value, formData) =>
      value !== formData.password
        ? "Las contraseñas no coinciden"
        : "",
  };

  const validateField = (name, value, formData) => {
    const error = validators[name]
      ? validators[name](value, formData)
      : "";
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const validateForm = (formData) => {
    const newErrors = {};
    for (const key in formData) {
      if (validators[key]) {
        const error = validators[key](formData[key], formData);
        if (error) newErrors[key] = error;
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return { errors, validateField, validateForm };
}
