// src/controllers/auth.controller.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import axios from "axios";
import { AuthService } from "../services/auth.service.js";

// Función para verificar reCAPTCHA v2
async function verifyRecaptcha(token) {
  try {
    const response = await axios.post(
      'https://www.google.com/recaptcha/api/siteverify',
      null,
      {
        params: {
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: token
        }
      }
    );

    console.log('Respuesta de reCAPTCHA:', response.data);
    return response.data.success;
  } catch (error) {
    console.error('Error verificando reCAPTCHA:', error);
    return false;
  }
}

// Registro de usuario
export const registerUser = async (req, res) => {
  try {
    const { rol_id, tipo, recaptchaToken } = req.body;

    // Validaciones comunes
    const { nombre, apellido, email, password } = req.body;
    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({
        error: "Campos obligatorios: nombre, apellido, email, password"
      });
    }

    // Verificar reCAPTCHA
    if (!recaptchaToken) {
      return res.status(400).json({
        error: "Por favor completa la verificación reCAPTCHA"
      });
    }

    const isValidCaptcha = await verifyRecaptcha(recaptchaToken);
    if (!isValidCaptcha) {
      return res.status(400).json({
        error: "Verificación de reCAPTCHA fallida. Por favor intenta nuevamente."
      });
    }

    // Verificar si el email ya existe
    const emailExists = await AuthService.checkEmailExists(email);
    if (emailExists) {
      return res.status(400).json({ error: "El email ya está registrado" });
    }

    // Verificar si el DNI ya existe
    if (req.body.dni) {
      const dniExists = await AuthService.checkDNIExists(req.body.dni);
      if (dniExists) {
        return res.status(400).json({ error: "El DNI ya está registrado" });
      }
    }

    let result;

    // Determinar tipo de registro
    if (rol_id == 2 || tipo === 'propietario') {
      // REGISTRO DE PROPIETARIO
      const { cuit, direccion_comercial } = req.body;

      // Validaciones específicas de propietario
      if (!cuit || !direccion_comercial) {
        return res.status(400).json({
          error: "Para propietarios: CUIT y dirección comercial son obligatorios"
        });
      }

      // Verificar si el CUIT ya existe
      const cuitExists = await AuthService.checkCUITExists(cuit);
      if (cuitExists) {
        return res.status(400).json({ error: "El CUIT ya está registrado" });
      }

      // Verificar que se hayan subido las fotos del DNI
      if (!req.files || !req.files.foto_dni_frente || !req.files.foto_dni_dorso) {
        return res.status(400).json({
          error: "Las fotos del DNI (frente y dorso) son obligatorias para propietarios"
        });
      }

      // Obtener rutas de los archivos subidos
      const archivos = {
        foto_dni_frente: req.files.foto_dni_frente[0].path,
        foto_dni_dorso: req.files.foto_dni_dorso[0].path
      };

      result = await AuthService.createPropietario(req.body, archivos);

      return res.status(201).json({
        message: "Propietario registrado con éxito. Tu cuenta está pendiente de verificación.",
        user: result.usuario,
        propietario: {
          id: result.propietario.id,
          estado_verificacion: result.propietario.estado_verificacion
        }
      });

    } else {
      // REGISTRO DE CLIENTE
      result = await AuthService.createCliente(req.body);

      return res.status(201).json({
        message: "Cliente registrado con éxito",
        user: result
      });
    }

  } catch (error) {
    console.error("Error en registerUser:", error);

    // Si hay error y se subieron archivos, podrías eliminarlos aquí
    // (opcional, para limpiar archivos huérfanos)

    res.status(500).json({ error: "Error en el servidor" });
  }
};

// Login con reCAPTCHA
export const loginUser = async (req, res) => {
  try {
    const { email, password, recaptchaToken } = req.body;

    console.log("Datos recibidos en backend:", {
      email,
      hasPassword: !!password,
      hasRecaptchaToken: !!recaptchaToken,
      recaptchaTokenLength: recaptchaToken?.length
    });

    // Validar campos requeridos
    if (!email || !password) {
      return res.status(400).json({
        error: "Email y contraseña son requeridos"
      });
    }

    // Verificar reCAPTCHA
    if (!recaptchaToken) {
      console.log("❌ No se recibió token de reCAPTCHA");
      return res.status(400).json({
        error: "Por favor completa la verificación reCAPTCHA"
      });
    }

    const isValidCaptcha = await verifyRecaptcha(recaptchaToken);
    if (!isValidCaptcha) {
      return res.status(400).json({
        error: "Verificación de reCAPTCHA fallida. Por favor intenta nuevamente."
      });
    }

    const user = await AuthService.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: "Usuario no encontrado" });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(400).json({ error: "Contraseña incorrecta" });
    }

    // Verificar si la cuenta está suspendida
    if (user.estado === 'suspendido') {
      const now = new Date();
      const suspensionEnd = user.suspension_end_date ? new Date(user.suspension_end_date) : null;

      if (suspensionEnd && suspensionEnd < now) {
        // La suspensión ha expirado, reactivar cuenta
        await AuthService.reactivateUser(user.usuario_id);
      } else {
        // Cuenta sigue suspendida
        return res.status(403).json({
          error: "Cuenta suspendida",
          reason: user.suspension_reason,
          endDate: user.suspension_end_date ? suspensionEnd.toISOString() : 'permanente'
        });
      }
    }

    // Actualizar last_login
    await AuthService.updateLastLogin(user.usuario_id);

    const token = jwt.sign(
      { id: user.usuario_id, role: user.rol_id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    let responseData = {
      message: "Login exitoso",
      token,
      user: {
        id: user.usuario_id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        telefono: user.telefono,
        rol: user.rol_id,
        estado: user.estado,
        last_login: new Date(),
      },
    };

    // Si es propietario, agregar información adicional adentro del objeto user
    if (user.rol_id === 2) {
      const propietarioInfo = await AuthService.getPropietarioCompleto(user.usuario_id);
      responseData.user.propietario = {
        cuit: propietarioInfo.cuit,
        razon_social: propietarioInfo.razon_social,
        direccion_comercial: propietarioInfo.direccion_comercial,
        estado_verificacion: propietarioInfo.estado_verificacion,
        notif_reservas: propietarioInfo.notif_reservas,
        notif_mensajes: propietarioInfo.notif_mensajes,
        notif_cambios: propietarioInfo.notif_cambios
      };
    }

    res.json(responseData);

  } catch (error) {
    console.error("Error en loginUser:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
};

// Cambiar contraseña
export const cambiarPassword = async (req, res) => {
  try {
    const { passwordActual, passwordNueva } = req.body;
    const usuarioId = req.user.id; // Del middleware de autenticación

    // Validar campos
    if (!passwordActual || !passwordNueva) {
      return res.status(400).json({
        error: "Debes proporcionar la contraseña actual y la nueva contraseña"
      });
    }

    // Validar longitud mínima
    if (passwordNueva.length < 6) {
      return res.status(400).json({
        error: "La nueva contraseña debe tener al menos 6 caracteres"
      });
    }

    // Obtener usuario
    const user = await AuthService.getUserById(usuarioId);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Verificar contraseña actual
    const validPassword = await bcrypt.compare(passwordActual, user.password_hash);
    if (!validPassword) {
      return res.status(400).json({ error: "La contraseña actual es incorrecta" });
    }

    // Hashear nueva contraseña
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordNueva, salt);

    // Actualizar contraseña
    await AuthService.updatePassword(usuarioId, passwordHash);

    res.json({ message: "Contraseña actualizada exitosamente" });

  } catch (error) {
    console.error("Error en cambiarPassword:", error);
    res.status(500).json({ error: "Error al cambiar la contraseña" });
  }
};
