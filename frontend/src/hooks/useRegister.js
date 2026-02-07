import { useState } from "react";
import { registerUser } from "../api/authApi";

export const useRegister = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRegister = async (formData) => {
    setLoading(true);
    setError(null);

    try {
      // Determinar si necesitamos FormData (para archivos) o JSON
      const needsFormData = formData.tipo === "propietario" &&
        (formData.foto_dni_frente || formData.foto_dni_dorso);

      let dataToSend;

      if (needsFormData) {
        // Crear FormData para propietarios con archivos
        dataToSend = new FormData();

        // Agregar rol_id
        dataToSend.append('rol_id', 2); // Propietario

        // Campos comunes
        dataToSend.append('nombre', formData.nombre);
        dataToSend.append('apellido', formData.apellido);
        dataToSend.append('email', formData.email);
        dataToSend.append('telefono', formData.telefono);
        dataToSend.append('fecha_nacimiento', formData.fecha_nacimiento);
        dataToSend.append('direccion', formData.direccion);
        dataToSend.append('dni', formData.dni);
        dataToSend.append('password', formData.password);
        dataToSend.append('tipo', formData.tipo);
        dataToSend.append('receiveNews', formData.receiveNews);

        // Campos específicos de propietario
        dataToSend.append('cuit', formData.cuit);
        dataToSend.append('direccion_comercial', formData.direccion_comercial);

        // Razón social (puede ser vacía)
        if (formData.razon_social) {
          dataToSend.append('razon_social', formData.razon_social);
        }

        // Archivos del DNI
        if (formData.foto_dni_frente) {
          dataToSend.append('foto_dni_frente', formData.foto_dni_frente);
        }
        if (formData.foto_dni_dorso) {
          dataToSend.append('foto_dni_dorso', formData.foto_dni_dorso);
        }

        // Token de reCAPTCHA
        if (formData.recaptchaToken) {
          dataToSend.append('recaptchaToken', formData.recaptchaToken);
        }

      } else {
        // Para clientes, usar JSON como antes
        dataToSend = {
          ...formData,
          rol_id: 3 // Cliente
        };
      }

      const data = await registerUser(dataToSend, needsFormData);
      return data;

    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { handleRegister, loading, error };
};