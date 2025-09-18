// src/hooks/useValidation.js
import { useState } from "react";

export function useValidation(initialState) {
  const [errors, setErrors] = useState({});

  // Regex para nombre y apellido:
  // - mínimo 3 letras
  // - permite un solo espacio seguido de más letras
  // - no admite números ni caracteres especiales
  const nameRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]{3,}(?: [A-Za-zÁÉÍÓÚáéíóúÑñ]+)?$/;
  
  // Función para validar fecha de nacimiento (mayor de 18 años)
  const validateAge = (dateString) => {
    if (!dateString) return false;
    
    const today = new Date();
    const birthDate = new Date(dateString);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1 >= 18;
    }
    return age >= 18;
  };

  // Función para validar DNI argentino
  const validateDNI = (dni) => {
    // Remover puntos y espacios
    const cleanDNI = dni.replace(/[.\s]/g, '');
    // Debe ser entre 7 y 8 dígitos
    return /^\d{7,8}$/.test(cleanDNI);
  };

  // Función para validar URL (opcional)
  const validateURL = (url) => {
    if (!url) return true; // Es opcional
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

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
      !value
        ? "El email es obligatorio"
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? "Correo inválido"
        : "",

    telefono: (value) =>
      !value
        ? "El teléfono es obligatorio"
        : !/^\d{10,15}$/.test(value)
        ? "Teléfono inválido (10-15 dígitos)"
        : "",

    fecha_nacimiento: (value) =>
      !value
        ? "La fecha de nacimiento es obligatoria"
        : !validateAge(value)
        ? "Debes ser mayor de 18 años"
        : "",

    direccion: (value) =>
      !value
        ? "La dirección es obligatoria"
        : value.length < 10
        ? "La dirección debe tener al menos 10 caracteres"
        : "",

    dni: (value) =>
      !value
        ? "El DNI es obligatorio"
        : !validateDNI(value)
        ? "DNI inválido (7-8 dígitos sin puntos)"
        : "",

    // avatar_url removido - se manejará después del login

    password: (value) =>
      !value
        ? "La contraseña es obligatoria"
        : !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value)
        ? "Debe tener 8+ caracteres, mayúscula, minúscula y número"
        : "",

    confirmPassword: (value, formData) =>
      !value
        ? "Confirma tu contraseña"
        : value !== formData.password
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
    
    // Validar campos obligatorios
    const requiredFields = ['nombre', 'apellido', 'email', 'telefono', 'fecha_nacimiento', 'direccion', 'dni', 'password', 'confirmPassword'];
    
    for (const key of requiredFields) {
      if (validators[key]) {
        const error = validators[key](formData[key], formData);
        if (error) newErrors[key] = error;
      }
    }

    // Validar términos y condiciones
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Debes aceptar los términos y condiciones";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return { errors, validateField, validateForm };
}