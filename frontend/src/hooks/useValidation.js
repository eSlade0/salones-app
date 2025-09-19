// src/hooks/useValidation.js
import { useState } from "react";

export function useValidation(initialState, accountType = "cliente") {
  const [errors, setErrors] = useState({});

  // Regex para nombre y apellido:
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
    const cleanDNI = dni.replace(/[.\s]/g, '');
    return /^\d{7,8}$/.test(cleanDNI);
  };

  // Función para validar CUIT argentino
  const validateCUIT = (cuit) => {
    const cleanCUIT = cuit.replace(/[-\s]/g, '');
    return /^\d{11}$/.test(cleanCUIT);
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
    // Campos comunes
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

    // Campos específicos para propietarios (información legal/comercial)
    cuit: (value) =>
      !value
        ? "El CUIT es obligatorio"
        : !validateCUIT(value)
        ? "CUIT inválido (formato: 11 dígitos)"
        : "",

    razon_social: (value) =>
      value && value.length < 3
        ? "La razón social debe tener al menos 3 caracteres"
        : "",

    direccion_comercial: (value) =>
      !value
        ? "La dirección comercial es obligatoria"
        : value.length < 10
        ? "La dirección debe tener al menos 10 caracteres"
        : "",

    // Validaciones para fotos del DNI
    foto_dni_frente: (value) =>
      !value
        ? "La foto del frente del DNI es obligatoria"
        : value.size > 5000000 // 5MB
        ? "La imagen no puede superar los 5MB"
        : !value.type.startsWith('image/')
        ? "El archivo debe ser una imagen"
        : "",

    foto_dni_dorso: (value) =>
      !value
        ? "La foto del dorso del DNI es obligatoria"
        : value.size > 5000000 // 5MB
        ? "La imagen no puede superar los 5MB"
        : !value.type.startsWith('image/')
        ? "El archivo debe ser una imagen"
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
    
    // Campos obligatorios comunes
    const commonRequiredFields = [
      'nombre', 'apellido', 'email', 'telefono', 
      'fecha_nacimiento', 'direccion', 'dni', 
      'password', 'confirmPassword'
    ];
    
    // Campos obligatorios adicionales para propietarios
    const ownerRequiredFields = [
      'cuit', 'direccion_comercial', 'foto_dni_frente', 'foto_dni_dorso'
    ];

    // Campos opcionales para propietarios (solo validar si tienen valor)
    const ownerOptionalFields = ['razon_social'];
    
    // Validar campos comunes
    for (const key of commonRequiredFields) {
      if (validators[key]) {
        const error = validators[key](formData[key], formData);
        if (error) newErrors[key] = error;
      }
    }

    // Validar campos específicos de propietarios
    if (accountType === "propietario") {
      for (const key of ownerRequiredFields) {
        if (validators[key]) {
          const error = validators[key](formData[key], formData);
          if (error) newErrors[key] = error;
        }
      }

      // Validar campos opcionales solo si tienen contenido
      for (const key of ownerOptionalFields) {
        if (formData[key] && validators[key]) {
          const error = validators[key](formData[key], formData);
          if (error) newErrors[key] = error;
        }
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